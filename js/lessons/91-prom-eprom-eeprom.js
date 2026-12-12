// Lesson 91: ROM lập trình được: PROM, EPROM, EEPROM (C12-L12).
import { el, clear } from "../utils/dom.js";
import { COLORS } from "../utils/colors.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { romGridWidget, fusesToBlow, rowToBits, capacityInfo, addrLines, bin, sig } from "../utils/memory.js";

export default {
  id: "prom-eprom-eeprom",
  order: 91,
  title: "ROM lập trình được: PROM, EPROM, EEPROM",
  subtitle: "Đốt cầu chì một lần, xóa bằng tia cực tím, hay xóa bằng điện ngay trên mạch.",
  objective:
    "Giải thích PROM cầu chì (mặc định 1, đốt thành 0, chỉ một lần) và quy trình lập trình; giải thích tế bào cổng nổi của EPROM (điện tích bị giữ lại); so sánh UV EPROM và EEPROM về cách xóa, thời gian xóa, lập trình trong mạch; đọc ký hiệu EPROM 2K × 8 và chế độ đọc/lập trình theo CE̅/PGM, OE̅, Vpp.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in text/tables is computed here.
// ---------------------------------------------------------------------------

// VD1: PROM 4 x 4
const P1 = ["1001", "0110", "1111", "0000"];
const zerosOf = (r) => r.split("").map((c, i) => (c === "0" ? "O<sub>" + (3 - i) + "</sub>" : null)).filter(Boolean);
const P1_BLOWN = P1.map((r) => zerosOf(r));
const P1_COUNTS = P1_BLOWN.map((l) => l.length);
const P1_TOTAL = P1_COUNTS.reduce((a, b) => a + b, 0);
const P1_FUSES = fusesToBlow(P1, 4);
const P1_TRY = ["0011", "0101", "1110", "1000"];
const P1_TRY_COUNTS = P1_TRY.map((r) => r.split("").filter((c) => c === "0").length);
const P1_TRY_TOTAL = P1_TRY_COUNTS.reduce((a, b) => a + b, 0);

// VD2: rewrite attempts. A new value is allowed only if no bit goes 0 -> 1.
const canOverwrite = (oldV, newV) => oldV.split("").every((b, i) => !(b === "0" && newV[i] === "1"));
const V2_OLD = "1011";
const V2_A = "1111";
const V2_B = "1001";
const V2_A_OK = canOverwrite(V2_OLD, V2_A);
const V2_B_OK = canOverwrite(V2_OLD, V2_B);

// VD3: EPROM 2K x 8
const E2K = capacityInfo(2048, 8);
const E2K_LINES = addrLines(2048);
const E_ADDR = 0x2a5;
const E_ADDR_BITS = bin(E_ADDR, 11);
const E_ADDR_GROUPS = E_ADDR_BITS.slice(0, 3) + " " + E_ADDR_BITS.slice(3, 7) + " " + E_ADDR_BITS.slice(7);
const E_ADDR_DEC = E_ADDR;
const E8K = capacityInfo(8192, 8);
const E8K_LINES = addrLines(8192);

// Exercise 2
const EX2_OLD = "11001010";
const EX2_CANDS = ["10001010", "11001110", "00000000"];
const EX2_OK = EX2_CANDS.map((v) => canOverwrite(EX2_OLD, v));

// Widget A presets (fuse mode)
const PRESET1 = P1.map((r) => rowToBits(r, 4));
const PRESET2 = P1_TRY.map((r) => rowToBits(r, 4));

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Giải thích</strong> PROM cầu chì: bit mặc định là 1, đốt cầu chì thành 0, chỉ một lần; <strong>tính</strong> số cầu chì cần đốt cho một nội dung cho trước." }),
        el("li", { html: "<strong>Giải thích</strong> tế bào cổng nổi của EPROM: vì sao điện tích bị giữ lại và bit không mất khi tắt điện." }),
        el("li", { html: "<strong>So sánh</strong> mask ROM, PROM, UV EPROM và EEPROM về cách xóa, thời gian xóa và khả năng lập trình ngay trong mạch." }),
        el("li", { html: "<strong>Đọc</strong> ký hiệu EPROM 2K × 8 và <strong>xác định</strong> chế độ đọc/lập trình theo " + sig("CE", true) + "/PGM, " + sig("OE", true) + ", Vpp." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: ROM là ma trận hàng × cột với decoder chọn hàng (bài 88, 89), dung lượng và số đường địa chỉ (bài 80), ngõ ra ba trạng thái (bài 76), và MOSFET như một công tắc: cổng = 1 thì dẫn, cổng = 0 thì không dẫn.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: đá, mực và bút chì",
      p("Ở bài 88, dữ liệu của mask ROM được “khắc” vào chip ngay trong nhà máy. Muốn đổi một bit, phải làm lại cả chip. Nhưng kỹ sư viết firmware sửa chương trình mỗi ngày. Họ không thể đợi nhà máy làm lại mặt nạ cho mỗi lần sửa."),
      p("Hãy nghĩ đến ba cách viết:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Khắc lên đá:</strong> bền, nhưng sửa không được. Đây là mask ROM (nhà máy làm)." }),
        el("li", { html: "<strong>Bút mực trên giấy:</strong> chính bạn viết, nhưng sai là hết sửa. Đây là PROM." }),
        el("li", { html: "<strong>Bút chì có tẩy:</strong> viết, tẩy, viết lại. Đây là EPROM và EEPROM; khác nhau ở <em>cách tẩy</em> và <em>tẩy mất bao lâu</em>." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "với một chip, “viết” nghĩa là gì? Làm sao một transistor <em>nhớ</em> được 0 hay 1 khi đã tắt điện, mà người dùng vẫn đổi được ý?" }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "bút chì tẩy được vô số lần, còn chip EPROM/EEPROM chỉ chịu được một số lần xóa nhất định. Và “giấy” của chip là điện tích, không phải mực." }),
      ]),
      p("<strong>Tóm ý:</strong> ba mức: đúc cố định (mask ROM), ghi một lần (PROM), xóa và ghi lại (EPROM, EEPROM)."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: cầu chì và cổng nổi",
      // --- 3a PROM ---
      el("h3", { text: "PROM: mỗi tế bào có một cầu chì" }),
      p("<strong>cầu chì (fuse):</strong> một đoạn dây rất mảnh nối transistor của tế bào với đường cột. Khi dòng điện đủ lớn chạy qua, đoạn dây này bị đứt, không nối lại được."),
      p("Ở mask ROM, “nối hay không” được quyết định lúc chế tạo. PROM đưa quyết định đó cho người dùng: <strong>chip xuất xưởng với mọi tế bào đều nối</strong>, người dùng tự cắt những chỗ muốn đổi."),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("h3", { text: "Cầu chì còn: lưu 1", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Hàng được chọn thì transistor dẫn, dòng đi qua cầu chì kéo cột lên mức cao: đọc ra <strong>1</strong>. Chip mới xuất xưởng toàn bit 1." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Cầu chì đốt: lưu 0", style: { marginTop: 0 } }),
          el("p", { class: "small", html: "Dây đã đứt nên không gì kéo cột lên; điện trở kéo xuống giữ cột ở mức thấp: đọc ra <strong>0</strong>." }),
        ]),
      ]),
      p("Vì cầu chì không nối lại được, PROM là bộ nhớ <strong>lập trình một lần</strong> (<strong>OTP</strong>, One-Time Programmable). Về vật liệu, cầu chì có thể làm bằng kim loại (nichrome), silicon đa tinh thể hoặc dùng mối nối pn; bài này chỉ cần hiểu chúng cùng một ý: đứt là xong."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Hiểu lầm hay gặp: " }),
        el("span", { html: "nhiều bạn nghĩ “lập trình PROM là ghi các bit 1”. Sai: chip đã sẵn toàn 1, việc duy nhất bạn làm được là <strong>đổi 1 thành 0</strong>. Chỉ đốt những ô cần là 0." }),
      ]),
      p("<strong>Quy trình lập trình PROM:</strong> (1) đặt một địa chỉ; (2) đưa xung lập trình (dòng lớn, ngắn) vào ngõ ra của <em>từng bit cần là 0</em>; (3) lặp lại với địa chỉ kế tiếp. Việc này do <strong>bộ lập trình PROM (PROM programmer)</strong>, một thiết bị riêng, làm tự động; không làm bằng mạch đọc thường."),
      exampleCard("Ví dụ minh hoạ 1: lập trình PROM 4 × 4", {
        given: "Muốn PROM 4 × 4 chứa các hàng 0…3 lần lượt là " + P1.join(", ") + ". Phải đốt những cầu chì nào, tổng cộng bao nhiêu? (Cột trái nhất là O<sub>3</sub>.)",
        steps: [
          ["Chip mới: cả 16 bit đều là 1 (16 cầu chì còn nguyên).", "Đó là trạng thái mặc định của PROM."],
          ["Chỉ đốt chỗ nội dung mong muốn là 0. Hàng 0 (" + P1[0] + "): " + P1_BLOWN[0].join(", ") + " ⇒ " + P1_COUNTS[0] + " cầu chì.", "Bit 1 đã sẵn có, không cần làm gì."],
          ["Hàng 1 (" + P1[1] + "): " + P1_BLOWN[1].join(", ") + " ⇒ " + P1_COUNTS[1] + " cầu chì. Hàng 2 (" + P1[2] + "): không đốt cái nào ⇒ " + P1_COUNTS[2] + ".", "Hàng toàn 1 là hàng để nguyên."],
          ["Hàng 3 (" + P1[3] + "): đốt cả bốn ⇒ " + P1_COUNTS[3] + " cầu chì.", "Hàng toàn 0 cần cắt hết."],
          ["Cộng: " + P1_COUNTS.join(" + ") + " = " + P1_TOTAL + ".", "Số cầu chì đốt = số bit 0 của nội dung."],
        ],
        result: "Phải đốt <strong>" + P1_TOTAL + "</strong> cầu chì; nếu đánh số 1…16 từ trái sang phải, từng hàng một thì đó là các cầu chì số " + P1_FUSES.join(", ") + ".",
        check: "Đếm số 0 trong bốn hàng " + P1.join(" ") + ": đúng " + P1_TOTAL + ". Đọc lại hàng 0: O<sub>2</sub> và O<sub>1</sub> bị đốt nên ra 0, hai cột kia còn 1 ⇒ " + P1[0] + ", khớp.",
        mistake: "Đếm số bit 1 (như ở mask ROM, nơi số transistor nối = số bit 1). Ở PROM cầu chì, số cần đốt = số bit <em>0</em>.",
      }),
      tryCard("Để PROM 4 × 4 chứa " + P1_TRY.join(", ") + " thì phải đốt bao nhiêu cầu chì?", "Đếm số 0 mỗi hàng: " + P1_TRY_COUNTS.join(" + ") + " = <strong>" + P1_TRY_TOTAL + "</strong>."),
      exampleCard("Ví dụ minh hoạ 2: sửa sai trên PROM", {
        given: "Hàng 2 của một PROM đã được ghi " + V2_OLD + ". (a) Có đổi thành " + V2_A + " được không? (b) Có đổi thành " + V2_B + " được không?",
        steps: [
          ["So sánh từng bit cũ với bit mới. Bit cũ đang là 0 ở vị trí O<sub>2</sub> (" + V2_OLD + ": O<sub>3</sub>=1, O<sub>2</sub>=0, O<sub>1</sub>=1, O<sub>0</sub>=1).", "Chỉ bit 0 mới mang dấu vết của cầu chì đã đứt."],
          ["(a) " + V2_A + " cần O<sub>2</sub> từ 0 lên 1: phải nối lại cầu chì đã đứt.", "Không có cách nối lại dây đã đứt ⇒ " + (V2_A_OK ? "được" : "<strong>không thể</strong>") + "."],
          ["(b) " + V2_B + " cần O<sub>1</sub> từ 1 xuống 0, các bit khác giữ nguyên: chỉ cần đốt thêm cầu chì O<sub>1</sub>.", "Đốt thêm luôn làm được ⇒ " + (V2_B_OK ? "<strong>được</strong>" : "không") + "."],
        ],
        result: "(a) " + V2_A + ": <strong>không</strong> thực hiện được. (b) " + V2_B + ": <strong>được</strong>, bằng cách đốt thêm O<sub>1</sub>.",
        check: "Quy tắc: ghi đè được khi và chỉ khi không bit nào đi từ 0 lên 1. (a) vi phạm ở O<sub>2</sub>; (b) chỉ có bước 1 → 0 ở O<sub>1</sub>.",
        mistake: "Nghĩ rằng có thể “ghi đè” tự do như RAM. Nếu lỡ ghi sai ở bit cần là 1, phải bỏ chip và dùng chip PROM mới.",
      }),
      tryCard("Hàng đang chứa 0110. Đổi thành 0100 được không? Đổi thành 1110 được không?", "0100: được (chỉ O<sub>1</sub> đi từ 1 xuống 0). 1110: <strong>không</strong> (O<sub>3</sub> phải đi từ 0 lên 1)."),
      p("<strong>Tóm ý:</strong> PROM: chip mới toàn 1; đốt cầu chì ⇒ 0; không quay lại; số cầu chì cần đốt = số bit 0."),

      // --- 3b EPROM ---
      el("h3", { text: "EPROM: cổng nổi giữ điện tích" }),
      p("Muốn xóa được, ta cần một “cầu chì” có thể nối lại, hay nói cách khác là một nơi <strong>giữ điện tích</strong> và có thể <strong>thả điện tích đó ra</strong>. EPROM làm điều này bằng một transistor MOS có thêm một lớp dẫn điện nằm giữa."),
      p("<strong>cổng nổi (floating gate):</strong> một lớp dẫn điện bị bao kín trong lớp oxit cách điện, nằm giữa kênh dẫn và <strong>cổng điều khiển (control gate)</strong>, tức cổng nối với đường hàng. “Nổi” vì nó không nối dây nào ra ngoài."),
      el("div", { style: { overflowX: "auto" } }, [floatingGateDiagram()]),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Lập trình:</strong> dùng điện áp cao, ép electron “nhảy” qua lớp oxit vào cổng nổi. Electron bị kẹt lại vì xung quanh toàn là chất cách điện, giữ được nhiều năm dù tắt điện." }),
        el("li", { html: "<strong>Tác dụng:</strong> electron kẹt trong cổng nổi đẩy lùi kênh dẫn, nên khi hàng được chọn (cổng điều khiển = 1) transistor <em>không dẫn</em> ⇒ đọc ra <strong>0</strong>. Cổng nổi trống ⇒ transistor dẫn ⇒ đọc ra <strong>1</strong>." }),
        el("li", { html: "<strong>Chip mới hoặc chip đã xóa:</strong> không còn electron kẹt ⇒ mọi bit là <strong>1</strong>." }),
      ]),
      p("Vì lập trình chỉ <em>thêm</em> electron, nên với EPROM cũng phải <strong>xóa trước khi ghi</strong>: đưa cả chip về toàn 1, rồi mới lập trình lại những bit cần là 0. EPROM dùng cổng nổi ra đời năm 1971 (transistor cổng nổi đã được đề xuất từ 1967), và cổng nổi là nền của EPROM, EEPROM, rồi Flash (bài 92)."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Phân biệt: " }),
        el("span", { html: "PROM và EPROM cùng mặc định bit <strong>1</strong> và cùng lập trình bằng cách tạo bit <strong>0</strong>. Khác nhau ở chỗ: ở PROM, 0 là <em>dây đứt vĩnh viễn</em>; ở EPROM, 0 là <em>electron bị kẹt</em>, có thể thả ra để về 1." }),
      ]),
      exampleCard("Ví dụ minh hoạ 3: đọc một tế bào EPROM", {
        given: "Tế bào A có electron kẹt trong cổng nổi; tế bào B có cổng nổi trống. Cả hai nằm ở hàng đang được chọn (cổng điều khiển = 1). Mỗi tế bào đọc ra bit nào?",
        steps: [
          ["Hàng được chọn ⇒ cổng điều khiển của A và B đều ở mức cao.", "Đây là điều kiện để tế bào “được đọc”."],
          ["B: cổng nổi trống ⇒ cổng điều khiển bật được kênh ⇒ transistor dẫn ⇒ cột bị kéo lên ⇒ <strong>1</strong>.", "Giống ô “có nối” của mask ROM."],
          ["A: electron kẹt cản trở, mức cao ở cổng điều khiển không đủ mở kênh ⇒ không dẫn ⇒ điện trở kéo xuống giữ cột ở thấp ⇒ <strong>0</strong>.", "Giống ô “không nối” của mask ROM."],
        ],
        result: "A đọc ra <strong>0</strong>, B đọc ra <strong>1</strong>.",
        check: "Quy ước chung của cả họ ROM: transistor dẫn khi hàng được chọn ⇒ 1; không dẫn ⇒ 0. EPROM chỉ khác ở chỗ “dẫn hay không” do electron kẹt quyết định, và có thể đổi lại.",
        mistake: "Nghĩ electron kẹt = bit 1 (vì “có điện tích”). Ở EPROM, có electron kẹt ⇒ <strong>0</strong>.",
      }),
      tryCard("Sau khi xóa hoàn toàn một EPROM, một tế bào bất kỳ đọc ra bit nào? Cổng nổi lúc đó có electron không?", "Đọc ra <strong>1</strong>; cổng nổi <strong>không</strong> còn electron kẹt."),
      p("<strong>Tóm ý:</strong> EPROM lưu bit bằng electron kẹt ở cổng nổi: có electron ⇒ 0, không ⇒ 1; muốn ghi lại phải xóa (về 1) trước."),

      // --- 3c UV vs EEPROM ---
      el("h3", { text: "Xóa bằng tia cực tím hay bằng điện?" }),
      p("Câu hỏi còn lại: làm sao <em>thả</em> electron ra khỏi cổng nổi? Có hai cách, và đó là điểm phân biệt hai họ chip:"),
      tableCard(
        ["", "UV EPROM", "EEPROM (E<sup>2</sup>PROM)"],
        [
          ["Cách xóa", "Chiếu tia cực tím (UV) qua <strong>cửa sổ thạch anh</strong> trên thân chip; năng lượng của UV giúp electron thoát khỏi cổng nổi.", "<strong>Xung điện</strong> đặt lên chip."],
          ["Thời gian xóa", "Vài phút dưới đèn UV chuyên dụng (ánh sáng mặt trời cũng xóa được, nhưng mất nhiều tuần)", "Vài mili giây"],
          ["Xóa ở đâu", "Phải <strong>tháo chip khỏi mạch</strong>, đưa vào hộp UV, rồi vào bộ lập trình", "<strong>Ngay trên mạch</strong>"],
          ["Xóa gì", "Toàn bộ chip, không chọn riêng", "Có thể xóa và ghi theo từng phần (theo giáo trình: xóa rồi ghi)"],
          ["Tế bào, giá", "Đơn giản, mật độ cao, rẻ hơn", "Phức tạp hơn ⇒ mật độ thấp hơn, đắt hơn"],
        ],
        { wide: true },
      ),
      p("EEPROM có hai loại tế bào: MOS cổng nổi và MNOS (chỉ cần biết tên). Cửa sổ thạch anh của UV EPROM có hệ quả thực tế: <strong>phải che kín cửa sổ</strong> (bằng miếng dán) khi chip đang chạy, nếu không ánh sáng mạnh sẽ từ từ làm mất dữ liệu."),
      p("<strong>Tóm ý:</strong> UV EPROM: tháo chip, xóa cả chip bằng tia cực tím, mất vài phút. EEPROM: xóa bằng điện, vài mili giây, ngay trên mạch, nhưng tế bào lớn và đắt hơn."),

      // --- 3d ký hiệu ---
      el("h3", { text: "Ký hiệu EPROM 2K × 8 và các chế độ làm việc" }),
      p("Một EPROM 2K × 8 có 2048 ô, mỗi ô 8 bit. Các chân chính:"),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>A<sub>0</sub>…A<sub>10</sub></strong>: 11 đường địa chỉ vì 2048 = 2<sup>11</sup>." }),
        el("li", { html: "<strong>O<sub>0</sub>…O<sub>7</sub></strong>: 8 đường dữ liệu, ngõ ra ba trạng thái (bài 76): khi chip không được đọc, ngõ ra ở trạng thái Z để không tranh chấp bus. Khi lập trình, chân này là chỗ <em>đưa dữ liệu vào</em>." }),
        el("li", { html: "<strong>" + sig("OE", true) + "</strong> (output enable): bằng 0 thì cho phép ngõ ra xuất dữ liệu." }),
        el("li", { html: "<strong>" + sig("CE", true) + "/PGM</strong>: vừa là chân chọn chip khi đọc (bằng 0 là chọn), vừa nhận xung lập trình khi ghi." }),
        el("li", { html: "<strong>Vpp</strong> (điện áp lập trình): chân cấp <em>điện áp cao</em> chỉ khi lập trình; khi đọc thì ở mức bình thường. Đây không phải nguồn nuôi thường V<sub>CC</sub>." }),
      ]),
      el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
        el("table", { class: "tbl tbl-bordered", style: { minWidth: "320px" } }, [
          el("thead", {}, [el("tr", {}, [
            el("th", { html: "Chế độ" }),
            el("th", { html: sig("CE", true) + "/PGM" }),
            el("th", { html: sig("OE", true) }),
            el("th", { html: "Vpp" }),
            el("th", { html: "O<sub>0</sub>…O<sub>7</sub>" }),
          ])]),
          el("tbody", {}, [
            ["Đọc", "0", "0", "bình thường", "dữ liệu ra"],
            ["Lập trình", "xung mức CAO", "1", "điện áp cao", "dữ liệu vào"],
            ["Cấm xuất (*)", "x", "1", "bình thường", "Z"],
          ].map((r) => el("tr", {}, r.map((c, i) => el("td", { style: { textAlign: "center", fontWeight: i === 0 ? "700" : "400" }, html: c })))))
        ]),
      ]),
      p("<span class='small text-2'>x = không quan tâm; Z = tổng trở cao (ngõ ra “ngắt” khỏi bus). (*) Hàng “Cấm xuất” là suy ra từ việc ngõ ra ba trạng thái: " + sig("OE", true) + " = 1 thì ngõ ra ở Z. Đây là cách giải thích của bài, nên đối chiếu với bảng dữ liệu (datasheet) của chip cụ thể.</span>"),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lưu ý khi đối chiếu giáo trình: " }),
        el("span", { html: "bảng chế độ của giáo trình chỉ có hai hàng “đọc” và “lập trình”; hàng “cấm xuất” do bài thêm vào cho đủ ý ba trạng thái. Ngoài ra, mức điện áp cụ thể của Vpp và độ rộng xung lập trình khác nhau giữa các chip, nên bài không nêu số." }),
      ]),
      exampleCard("Ví dụ minh hoạ 4: đọc ô 0x2A5 của EPROM 2K × 8", {
        given: "Cho EPROM 2K × 8. (a) Cần mấy đường địa chỉ và dung lượng bao nhiêu bit? (b) Muốn đọc ô 0x2A5, đặt A<sub>10</sub>…A<sub>0</sub> bằng gì và hai chân " + sig("CE", true) + "/PGM, " + sig("OE", true) + " bằng gì?",
        steps: [
          ["(a) 2K = 2048 = 2<sup>" + E2K_LINES + "</sup> ⇒ " + E2K_LINES + " đường địa chỉ A<sub>0</sub>…A<sub>" + (E2K_LINES - 1) + "</sub>.", "n đường địa chỉ gọi được 2<sup>n</sup> ô (bài 80)."],
          ["Dung lượng = " + E2K.words + " × " + E2K.width + " = " + E2K.bits + " bit (" + E2K.bytes + " byte).", "Số ô nhân độ rộng mỗi ô."],
          ["(b) Đổi 0x" + E_ADDR.toString(16).toUpperCase() + " = " + E_ADDR_DEC + " sang nhị phân 11 bit: " + E_ADDR_GROUPS + ".", "Mỗi chữ số hex = 4 bit; thêm số 0 ở đầu cho đủ 11 bit."],
          ["Đặt A<sub>10</sub>…A<sub>0</sub> = " + E_ADDR_GROUPS + " (A<sub>10</sub> là bit trái nhất).", "Bit đánh số từ 0 ở bên phải."],
          ["Chế độ đọc: " + sig("CE", true) + "/PGM = 0, " + sig("OE", true) + " = 0, Vpp ở mức bình thường.", "Theo bảng chế độ: đọc cần cả hai chân thấp."],
        ],
        result: "11 đường địa chỉ, " + E2K.bits + " bit. Đọc ô 0x" + E_ADDR.toString(16).toUpperCase() + ": địa chỉ " + E_ADDR_GROUPS + ", " + sig("CE", true) + "/PGM = 0, " + sig("OE", true) + " = 0; dữ liệu 8 bit hiện ở O<sub>0</sub>…O<sub>7</sub>.",
        check: "Ghép lại " + E_ADDR_BITS + "<sub>2</sub> = " + parseInt(E_ADDR_BITS, 2) + " = 0x" + parseInt(E_ADDR_BITS, 2).toString(16).toUpperCase() + ", đúng địa chỉ cần đọc. " + E2K.words + " × 8 = " + E2K.bits + ".",
        mistake: "Để " + sig("OE", true) + " = 1 khi muốn đọc: ngõ ra sẽ ở Z và bạn không thấy dữ liệu; hoặc nhầm Vpp là nguồn nuôi và cấp điện áp cao khi chỉ muốn đọc.",
      }),
      tryCard("EPROM 8K × 8 có bao nhiêu đường địa chỉ và dung lượng bao nhiêu bit?", E8K_LINES + " đường (8K = 8192 = 2<sup>" + E8K_LINES + "</sup>); dung lượng " + E8K.words + " × 8 = <strong>" + E8K.bits + " bit</strong>."),
      p("<strong>Tóm ý:</strong> EPROM có ngõ ra ba trạng thái; đọc = cả " + sig("CE", true) + "/PGM và " + sig("OE", true) + " bằng 0; lập trình = Vpp cao + xung ở " + sig("CE", true) + "/PGM."),
    ),
  );


  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: nâng cấp firmware và chọn loại ROM",
      p("Các ví dụ ở phần trước đã tính số cầu chì, kiểm tra quy tắc “chỉ 1 → 0” và đọc EPROM 2K × 8. Hai ví dụ dưới đây đặt các loại ROM vào một tình huống thật để thấy vì sao có nhiều loại."),
      exampleCard("Ví dụ minh hoạ 5: sửa lỗi firmware bằng UV EPROM và bằng EEPROM", {
        given: "Một thiết bị đã lắp sẵn trên bảng mạch, chương trình (firmware) nằm trong ROM. Kỹ sư phát hiện lỗi và có bản sửa. Hãy liệt kê các bước nếu ROM là (a) UV EPROM, (b) EEPROM.",
        steps: [
          ["(a) Tắt thiết bị, <strong>tháo chip</strong> khỏi đế cắm.", "UV EPROM chỉ xóa được bằng ánh sáng, mà chip đang nằm trong mạch nên không chiếu được cửa sổ một cách an toàn."],
          ["Đặt chip dưới đèn UV, chờ <strong>vài phút</strong>.", "Tia UV cấp năng lượng cho electron thoát khỏi cổng nổi; toàn chip về 1."],
          ["Cắm chip vào bộ lập trình, ghi toàn bộ nội dung mới (chỉ tạo các bit 0 cần thiết), rồi <strong>gắn chip lại</strong> vào mạch.", "Chip đã xóa trống nên mới ghi được (xóa trước khi ghi)."],
          ["(b) EEPROM: giữ nguyên chip trên mạch, cho mạch phát <strong>xung điện</strong> để xóa (vài mili giây) rồi ghi nội dung mới.", "EEPROM xóa bằng điện nên không cần tháo, không cần đèn UV."],
        ],
        result: "(a) tháo chip, chiếu UV vài phút, lập trình lại, lắp lại; (b) xóa và ghi bằng điện, ngay trên mạch, mỗi lần vài mili giây.",
        check: "So sánh hai quy trình: số thao tác thủ công của (a) là 3 (tháo, chiếu, lắp lại), của (b) là 0. Đây chính là lý do EEPROM dù đắt vẫn được dùng khi cần cập nhật nhiều lần.",
        mistake: "Nghĩ rằng UV EPROM có thể sửa “một bit” tại chỗ. Muốn đổi dù chỉ một bit, phải xóa cả chip rồi ghi lại cả nội dung.",
      }),
      tryCard("Một PROM đã đốt sai một cầu chì, cần đổi nội dung. UV EPROM cùng tình huống thì làm gì? Hai cách khác nhau thế nào?", "PROM: <strong>bỏ chip, thay chip mới</strong> và đốt lại. UV EPROM: tháo chip, xóa bằng UV rồi ghi lại, <strong>dùng lại chính chip đó</strong>."),
      exampleCard("Ví dụ minh hoạ 6: chọn loại ROM theo giai đoạn sản phẩm", {
        given: "Một nhóm làm bộ điều khiển đồ chơi. Tuần đầu, firmware sửa vài lần mỗi ngày. Sau đó sản xuất 1 000 000 chiếc với nội dung cố định. Nên chọn loại ROM nào ở mỗi giai đoạn?",
        steps: [
          ["Giai đoạn phát triển: nội dung đổi liên tục ⇒ cần loại <strong>xóa và ghi lại</strong>.", "Mask ROM và PROM không sửa được, mỗi lần sửa là bỏ một chip."],
          ["Trong nhóm xóa được, EEPROM xóa bằng điện, vài mili giây, ngay trên mạch ⇒ nhanh hơn UV EPROM mất vài phút và phải tháo chip.", "Một ngày sửa nhiều lần, thời gian mỗi lần quyết định."],
          ["Giai đoạn sản xuất hàng triệu chiếc, nội dung cố định ⇒ <strong>mask ROM</strong>.", "Mặt nạ làm một lần rất tốn, nhưng chia cho 1 000 000 chiếc thì giá mỗi chip thấp nhất."],
          ["Nếu chỉ sản xuất vài trăm chiếc ⇒ PROM (OTP) hợp hơn.", "Số lượng nhỏ thì chi phí mặt nạ không đáng; PROM rẻ và không phải thiết kế lại mặt nạ."],
        ],
        result: "Phát triển: <strong>EEPROM</strong> (hoặc UV EPROM). Sản xuất 1 000 000 chiếc: <strong>mask ROM</strong>; số lượng ít: <strong>PROM</strong>.",
        check: "Mỗi lựa chọn khớp một tiêu chí: sửa được hay không, thời gian sửa, và chi phí khi nhân lên theo số lượng.",
        mistake: "Chọn EEPROM cho cả hai giai đoạn chỉ vì “tiện”. Với số lượng rất lớn, mỗi đồng chênh lệch giá trên mỗi chip nhân lên thành khoản lớn.",
      }),
      tryCard("Một bảng mã ký tự cố định, bán 500 chiếc. Nên dùng loại nào? Vì sao không chọn mask ROM?", "<strong>PROM</strong> (hoặc OTP): nội dung cố định nên không cần xóa, mà 500 chiếc quá ít để bù chi phí làm mặt nạ của mask ROM."),
      p("<strong>Tóm ý:</strong> chọn ROM dựa vào ba câu hỏi: nội dung có đổi không, đổi bao lâu một lần, và số lượng bao nhiêu."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: đốt cầu chì, thử xóa, thử cổng nổi",
      el("h3", { text: "A. Lập trình PROM: đốt cầu chì một chiều" }),
      p("<strong>Cách dùng:</strong> (1) bảng mục tiêu hiển thị bên cạnh lưới; (2) bấm một ô <strong>1</strong> để đốt cầu chì (ô chuyển sang 0, có tia lửa); (3) ô 0 không bấm lại được; (4) quan sát bộ đếm cầu chì đã đốt và bấm <strong>Kiểm tra</strong>. Hãy <strong>dự đoán</strong> trước: cần đốt bao nhiêu cầu chì? Nếu đốt nhầm một ô thì sao? Nút “Làm lại chip mới” mô phỏng việc bỏ chip hỏng và lấy chip khác."),
      romGridWidget({
        mode: "fuse",
        showFuseNumbers: true,
        presets: [
          { label: "Bảng ở ví dụ 1 (4 × 4)", rows: 4, cols: 4, target: PRESET1 },
          { label: "Bảng tự thử (4 × 4)", rows: 4, cols: 4, target: PRESET2 },
        ],
      }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Đốt cố tình một ô sai (đáng lẽ phải giữ 1), rồi bấm “Kiểm tra”. Có cách nào sửa không? (Không: chỉ còn cách “Làm lại chip mới”.)" }),
          el("li", { html: "Chọn bảng ví dụ 1 và đếm trước số cầu chì cần đốt, so với bộ đếm khi bạn làm xong." }),
          el("li", { html: "Hàng toàn 1 cần bao nhiêu thao tác? Hàng toàn 0?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> PROM chỉ có một chiều 1 → 0; đốt nhầm là hỏng chip."),

      el("h3", { text: "B. So sánh bốn loại ROM: thử sửa một bit" }),
      p("Mỗi thẻ là một loại ROM. Hãy <strong>dự đoán</strong> điều gì xảy ra rồi bấm “Thử sửa 1 bit”."),
      romCompareWidget(),
      p("<strong>Tóm ý:</strong> mask ROM không sửa; PROM chỉ 1 → 0; UV EPROM xóa cả chip bằng UV; EEPROM xóa bằng điện trong mạch."),

      el("h3", { text: "C. Một từ 4 bit EPROM: lập trình và xóa bằng cổng nổi" }),
      p("Bốn tế bào cạnh nhau là một hàng. <strong>Cách dùng:</strong> bấm “Lập trình” dưới một tế bào để ép electron vào cổng nổi (bit thành 0); bấm “Đọc hàng” để thấy tế bào nào dẫn; chọn kiểu chip rồi bấm “Xóa”. <strong>Dự đoán</strong> trước: một tế bào đã là 0 có lập trình thêm được để thành 1 không?"),
      floatingGateWidget(),
      p("<strong>Tóm ý:</strong> lập trình chỉ thêm electron (bit → 0); chỉ phép xóa mới đưa bit về 1."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("prom-eprom-eeprom", [
      {
        prompt: "Ở PROM cầu chì, khi một cầu chì bị <strong>đốt</strong> thì bit lưu là:",
        options: [{ label: "1" }, { label: "0" }, { label: "Z (tổng trở cao)" }, { label: "Có thể đổi lại về 1" }],
        answer: 1,
        hint: "Đốt cầu chì là cắt đường kéo cột lên mức cao.",
        explanation: "Cầu chì còn ⇒ 1; đốt đứt ⇒ 0. Cầu chì không nối lại được nên bit không thể đổi lại về 1.",
      },
      {
        prompt: "Sau khi <strong>xóa</strong> một EPROM, mọi bit có giá trị:",
        options: [{ label: "Mức logic 1" }, { label: "Mức logic 0" }, { label: "Giữ nguyên như trước" }, { label: "Không xác định" }],
        answer: 0,
        hint: "Xóa là thả hết electron khỏi cổng nổi.",
        explanation: "Không còn electron kẹt ⇒ transistor dẫn khi hàng được chọn ⇒ đọc ra 1. Vì vậy chip đã xóa là toàn 1.",
      },
      {
        prompt: "Loại nào lập trình lại được mà <strong>không cần tháo chip</strong> khỏi mạch?",
        options: [{ label: "UV EPROM" }, { label: "PROM" }, { label: "Mask ROM" }, { label: "EEPROM" }],
        answer: 3,
        hint: "Loại nào xóa bằng xung điện?",
        explanation: "EEPROM xóa và ghi bằng xung điện ngay trên mạch. UV EPROM cần tháo ra chiếu tia cực tím; PROM chỉ ghi một lần; mask ROM cố định.",
      },
      {
        prompt: "EPROM 2K × 8 cần bao nhiêu đường địa chỉ?",
        options: [{ label: "8" }, { label: "11" }, { label: "16" }, { label: "2048" }],
        answer: 1,
        hint: "2K = 2048 = 2 mũ bao nhiêu?",
        explanation: "2048 = 2<sup>11</sup> ⇒ 11 đường (A<sub>0</sub>…A<sub>10</sub>). Số 8 là độ rộng dữ liệu; 2048 là số ô.",
      },
      {
        prompt: "Để <strong>đọc</strong> EPROM, hai chân " + sig("CE", true) + "/PGM và " + sig("OE", true) + " phải ở mức:",
        options: [{ label: "Cả hai bằng 0" }, { label: "Cả hai bằng 1" }, { label: sig("CE", true) + "/PGM = 1, " + sig("OE", true) + " = 0" }, { label: sig("CE", true) + "/PGM = 0, " + sig("OE", true) + " = 1" }],
        answer: 0,
        hint: "Cả hai đều tích cực thấp: muốn bật chức năng thì phải đưa chúng xuống 0.",
        explanation: "Chọn chip (" + sig("CE", true) + " = 0) và cho phép ngõ ra (" + sig("OE", true) + " = 0). Nếu " + sig("OE", true) + " = 1 thì ngõ ra ở Z, không thấy dữ liệu.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đếm cầu chì",
        "Muốn PROM 4 × 4 chứa " + P1_TRY.join(", ") + " thì phải đốt bao nhiêu cầu chì?",
        ["Cầu chì cần đốt ứng với bit 0, không phải bit 1.", "Đếm số 0 của từng hàng rồi cộng."],
        P1_TRY.map((r, i) => "Hàng " + i + " (" + r + "): " + P1_TRY_COUNTS[i]).join("; ") + ". Tổng " + P1_TRY_COUNTS.join(" + ") + " = <strong>" + P1_TRY_TOTAL + "</strong>.",
      ),
      exercise(
        "Bài 2 (vừa): giá trị nào ghi đè được",
        "Một ô PROM đang chứa " + EX2_OLD + ". Trong các giá trị " + EX2_CANDS.join(", ") + ", giá trị nào có thể ghi đè được?",
        ["Ghi đè được khi không bit nào cần đi từ 0 lên 1.", "Tìm các vị trí bit đang là 0 trong " + EX2_OLD + " rồi so với giá trị mới."],
        EX2_CANDS.map((v, i) => v + ": " + (EX2_OK[i] ? "<strong>được</strong>" : "<strong>không</strong>")).join("; ") + ". Giải thích: " + EX2_CANDS[0] + " chỉ đốt thêm bit 6 (1 → 0); " + EX2_CANDS[2] + " đốt thêm mọi bit còn là 1; " + EX2_CANDS[1] + " cần bit 2 từ 0 lên 1 nên không thể.",
      ),
      exercise(
        "Bài 3 (vừa): EPROM 8K × 8",
        "EPROM 8K × 8 có bao nhiêu đường địa chỉ và dung lượng bao nhiêu bit?",
        ["8K = 8 × 1024 = 8192.", "Số đường địa chỉ là log<sub>2</sub> của số ô."],
        "8192 = 2<sup>" + E8K_LINES + "</sup> ⇒ <strong>" + E8K_LINES + "</strong> đường địa chỉ; dung lượng " + E8K.words + " × 8 = <strong>" + E8K.bits + "</strong> bit.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): chọn ROM cho sản phẩm",
        "Một sản phẩm đang phát triển, firmware còn sửa nhiều lần; khi sản xuất hàng triệu chiếc thì nội dung cố định. Nên dùng loại ROM nào ở mỗi giai đoạn, vì sao? Hãy giải thích bằng lời của bạn.",
        ["Giai đoạn phát triển cần xóa và ghi nhiều lần.", "Mask ROM rẻ khi số lượng lớn nhưng tốn chi phí làm mặt nạ ban đầu."],
        "Phát triển: EEPROM (xóa nhanh bằng điện, ngay trên mạch) hoặc UV EPROM (rẻ hơn nhưng mỗi lần phải tháo chip, chờ vài phút). Sản xuất hàng triệu chiếc: mask ROM, vì chi phí mặt nạ chia ra nhiều chip nên giá mỗi chiếc thấp nhất; nếu số lượng chỉ vừa phải thì PROM/OTP hợp hơn.",
      ),
      exercise(
        "Bài 5 (khó): vì sao EPROM phải xóa trước khi ghi?",
        "Giải thích bằng lời: vì sao với EPROM, muốn đổi một bit từ 0 thành 1 thì phải xóa cả chip rồi mới ghi lại, còn đổi từ 1 thành 0 thì không cần xóa?",
        ["Lập trình làm gì với cổng nổi: thêm hay bớt electron?", "Xóa làm gì? Có chọn riêng từng tế bào được không (với UV EPROM)?"],
        "Lập trình chỉ <em>thêm</em> electron vào cổng nổi (bit 1 → 0). Muốn bit về 1 phải <em>thả</em> electron ra, mà thao tác xóa của UV EPROM tác động lên cả chip cùng lúc. Vì vậy: đổi 1 → 0 chỉ cần lập trình; đổi 0 → 1 phải xóa cả chip (toàn 1) rồi ghi lại mọi bit cần là 0.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>PROM:</strong> chip mới toàn 1; đốt cầu chì ⇒ 0; không sửa được (OTP). Số cầu chì cần đốt = số bit 0.",
        "<strong>EPROM:</strong> tế bào cổng nổi, electron bị kẹt ⇒ 0, không có electron ⇒ 1. Phải xóa (về toàn 1) trước khi ghi lại.",
        "<strong>UV EPROM:</strong> tháo chip, xóa cả chip bằng tia cực tím trong vài phút. <strong>EEPROM:</strong> xóa bằng xung điện vài mili giây, ngay trên mạch, nhưng tế bào lớn và đắt hơn.",
        "<strong>EPROM 2K × 8:</strong> 11 đường địa chỉ, ngõ ra ba trạng thái; đọc khi " + sig("CE", true) + "/PGM = 0 và " + sig("OE", true) + " = 0; lập trình cần Vpp điện áp cao.",
        "Bài kế tiếp: bộ nhớ Flash, cũng dùng tế bào cổng nổi nhưng có mật độ cao và ghi được ngay trong hệ thống.",
      ]),
    ),
  );
}


// ============================================================================
// Static pieces
// ============================================================================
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

function tableCard(head, rows, { wide = false } = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: wide ? "100%" : "auto", minWidth: "260px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => el("td", {
        style: { textAlign: "left", fontWeight: i === 0 && wide ? "700" : "400", verticalAlign: "top" },
        html: String(c),
      }))))),
    ]),
  ]);
}

// Static cross-section sketch of a floating-gate cell.
function floatingGateDiagram() {
  const box = el("div", { style: { textAlign: "center", margin: "8px 0" } });
  box.innerHTML =
    `<svg viewBox="0 0 320 170" width="100%" style="max-width:360px" role="img" aria-label="Tế bào cổng nổi">` +
    `<rect x="40" y="14" width="240" height="26" rx="3" fill="${COLORS.logic1Bg}" stroke="${COLORS.logic1}"/>` +
    `<text x="160" y="31" text-anchor="middle" font-size="12" fill="${COLORS.text}">Cổng điều khiển (nối đường hàng)</text>` +
    `<rect x="40" y="46" width="240" height="22" fill="none" stroke="${COLORS.text3}" stroke-dasharray="4 3"/>` +
    `<text x="286" y="60" font-size="10" fill="${COLORS.text3}">oxit</text>` +
    `<rect x="80" y="72" width="160" height="22" rx="3" fill="${COLORS.logic0Bg}" stroke="${COLORS.logic0}"/>` +
    `<text x="160" y="87" text-anchor="middle" font-size="12" fill="${COLORS.text}">Cổng nổi (không nối dây)</text>` +
    `<rect x="40" y="98" width="240" height="14" fill="none" stroke="${COLORS.text3}" stroke-dasharray="4 3"/>` +
    `<rect x="40" y="116" width="240" height="26" rx="3" fill="${COLORS.surface2 || "#eee"}" stroke="${COLORS.text3}"/>` +
    `<text x="160" y="133" text-anchor="middle" font-size="12" fill="${COLORS.text}">Kênh dẫn giữa Nguồn và Máng</text>` +
    `<text x="160" y="162" text-anchor="middle" font-size="11" fill="${COLORS.text2}">Electron kẹt ở cổng nổi ⇒ kênh không dẫn ⇒ 0</text>` +
    `</svg>`;
  return box;
}

// Four ROM types: "try to change one bit" feedback.
function romCompareWidget() {
  const types = [
    { name: "Mask ROM", color: "card-soft-peach", msg: "<strong>Không thể.</strong> Nội dung được đúc bằng mặt nạ lúc sản xuất. Muốn đổi, phải làm chip mới." },
    { name: "PROM", color: "card-soft-butter", msg: "<strong>Chỉ 1 → 0.</strong> Đốt thêm cầu chì được; nối lại cầu chì đã đứt thì không. Sai bit cần là 1 ⇒ thay chip." },
    { name: "UV EPROM", color: "card-soft-sky", msg: "<strong>Tháo chip, chiếu UV vài phút, ghi lại cả chip.</strong> Không xóa riêng một bit; phải đưa vào bộ lập trình." },
    { name: "EEPROM", color: "card-soft-mint", msg: "<strong>Xóa bằng điện vài mili giây, ngay trên mạch.</strong> Không cần tháo chip, không cần đèn UV." },
  ];
  const grid = el("div", { class: "grid grid-2", style: { gap: "10px" } });
  types.forEach((t) => {
    const out = el("div", { class: "small", style: { marginTop: "6px", minHeight: "40px", color: COLORS.text2 }, text: "Chưa thử." });
    const btn = el("button", { class: "btn btn-sm", text: "Thử sửa 1 bit" });
    btn.addEventListener("click", () => { out.innerHTML = t.msg; });
    grid.appendChild(el("div", { class: "card " + t.color, style: { padding: "12px" } }, [
      el("h3", { text: t.name, style: { marginTop: 0 } }),
      btn,
      out,
    ]));
  });
  return grid;
}

// Floating-gate word: 4 cells. Programming adds electrons (bit -> 0); only erase restores 1.
function floatingGateWidget() {
  const N = 4;
  const trapped = Array(N).fill(false);
  let kind = "uv";
  let message = "Chip mới: cổng nổi trống, mọi bit đọc ra 1.";
  let readShown = false;
  const card = el("div", { class: "card" });

  function render() {
    clear(card);
    const row = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" } });
    trapped.forEach((t, i) => {
      const prog = el("button", { class: "btn btn-sm", text: "Lập trình" });
      prog.addEventListener("click", () => {
        if (trapped[i]) message = "Tế bào " + (N - 1 - i) + " đã có electron (bit 0). Lập trình thêm không đổi được thành 1; chỉ có xóa mới làm được.";
        else { trapped[i] = true; message = "Đã ép electron vào cổng nổi của tế bào " + (N - 1 - i) + ": bit chuyển 1 → 0."; }
        readShown = false;
        render();
      });
      const bitTxt = readShown ? (t ? "0" : "1") : "?";
      row.appendChild(el("div", { class: "card", style: { padding: "8px", width: "112px", textAlign: "center", background: t ? COLORS.logic0Bg : COLORS.logic1Bg } }, [
        el("div", { class: "small", html: "O<sub>" + (N - 1 - i) + "</sub>" }),
        el("div", { style: { fontSize: "11px", margin: "4px 0" }, text: t ? "● electron kẹt" : "○ cổng nổi trống" }),
        el("div", { style: { fontSize: "11px", color: COLORS.text2 }, text: t ? "kênh không dẫn" : "kênh dẫn" }),
        el("div", { class: "mono", style: { fontSize: "20px", fontWeight: "700", margin: "4px 0" }, text: bitTxt }),
        prog,
      ]));
    });
    card.appendChild(row);

    const read = el("button", { class: "btn btn-sm", text: "Đọc hàng (cổng điều khiển = 1)" });
    read.addEventListener("click", () => {
      readShown = true;
      message = "Đọc O<sub>3</sub>…O<sub>0</sub> = " + trapped.map((t) => (t ? 0 : 1)).join("") + ".";
      render();
    });
    const sel = el("select", {}, [
      el("option", { value: "uv", text: "UV EPROM" }),
      el("option", { value: "ee", text: "EEPROM" }),
    ]);
    sel.value = kind;
    sel.addEventListener("change", () => { kind = sel.value; });
    const erase = el("button", { class: "btn btn-sm", text: "Xóa" });
    erase.addEventListener("click", () => {
      trapped.fill(false);
      readShown = false;
      message = kind === "uv"
        ? "Chiếu tia cực tím vài phút (sau khi tháo chip): electron thoát khỏi cổng nổi, <strong>toàn chip</strong> về 1."
        : "Xung điện vài mili giây ngay trên mạch: electron bị rút khỏi cổng nổi, các bit về 1.";
      render();
    });
    card.appendChild(el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center", marginTop: "10px", justifyContent: "center" } }, [
      read, el("span", { class: "small", text: "Kiểu chip:" }), sel, erase,
    ]));
    card.appendChild(el("div", { class: "small", style: { marginTop: "8px", minHeight: "36px" }, html: message }));
  }
  render();
  return card;
}
