// Lesson 81: Đọc và ghi bộ nhớ; RAM và ROM (C12-L2).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { createMemory, decodeHigh, addrLines, capacityInfo, bin, sig, memoryRWWidget } from "../utils/memory.js";

export default {
  id: "memory-read-write",
  order: 81,
  title: "Đọc và ghi bộ nhớ; RAM và ROM",
  subtitle: "Bus địa chỉ chọn ô, bus dữ liệu chở bit, tín hiệu Read/Write ra lệnh.",
  objective:
    "Mô tả sơ đồ khối của bộ nhớ (giải mã địa chỉ, ma trận, bus địa chỉ, bus dữ liệu, tín hiệu đọc/ghi); thực hiện từng bước một thao tác ghi và một thao tác đọc; giải thích vì sao ghi thì mất dữ liệu cũ còn đọc thì không; phân biệt RAM và ROM, bộ nhớ bay hơi và không bay hơi.",
  render,
};

// ---------------------------------------------------------------------------
// Data of the lesson. Every number shown in the examples is computed here
// (not typed by hand) so that text, tables and widgets can never disagree.
// ---------------------------------------------------------------------------
const WORDS = 8;
const WIDTH = 8;
const INITIAL = ["11001010", "00010111", "11110000", "01010101", "00111100", "10000001", "01101001", "11100011"];

// "10110110" -> "1011 0110" (nibbles are easier to read).
const nib = (s) => s.replace(/(.{4})(?=.)/g, "$1 ");
// Content of a memory cell array as spaced nibbles; null (lost data) -> "????".
const show = (v, w = WIDTH) => (v == null ? "?".repeat(w).replace(/(.{4})(?=.)/g, "$1 ") : nib(bin(v, w)));

// --- Example data -----------------------------------------------------------
const RW_N = addrLines(WORDS); // 3 address lines
const CAP = capacityInfo(WORDS, WIDTH);

// VD1 (decoder): address 101
const DEC_ADDR = 0b101;
const DEC_OUT = decodeHigh(RW_N, DEC_ADDR); // [0,0,0,0,0,1,0,0]

// VD2 (write 1011 0110 to 101), VD3 (read 011), VD4 (read 101 again)
const WRITE_ADDR = 0b101;
const WRITE_DATA = 0b10110110;
const mem = createMemory(WORDS, WIDTH, INITIAL);
const beforeWrite = mem.cells.slice();
const oldAtWrite = mem.read(WRITE_ADDR);
mem.write(WRITE_ADDR, WRITE_DATA);
const afterWrite = mem.cells.slice();
const unchangedCount = afterWrite.filter((v, i) => v === beforeWrite[i]).length; // 7
const READ_ADDR = 0b011;
const readValue = mem.read(READ_ADDR);
const stillAfterRead = mem.read(READ_ADDR);
const readAgain = mem.read(WRITE_ADDR);

// Power-loss scenario (VD5): RAM loses everything, ROM keeps everything.
const ramMem = createMemory(WORDS, WIDTH, INITIAL);
const romMem = createMemory(WORDS, WIDTH, INITIAL);
ramMem.powerOff(true);
romMem.powerOff(false);

// Variant for "Tự thử": write 0000 1111 to 010, then read twice.
const tryMem = createMemory(WORDS, WIDTH, INITIAL);
tryMem.write(0b010, 0b00001111);
const tryRead1 = tryMem.read(0b010);
const tryRead2 = tryMem.read(0b010);

// Exercise 2: write 1111 1111 -> 000, read, write 0000 0000 -> 000, read.
const ex2Mem = createMemory(WORDS, WIDTH, INITIAL);
const ex2Steps = [];
ex2Mem.write(0, 0xff); ex2Steps.push(0xff);
ex2Steps.push(ex2Mem.read(0));
ex2Mem.write(0, 0x00); ex2Steps.push(0x00);
ex2Steps.push(ex2Mem.read(0));

// Exercise 3: 4 address lines, 8 data lines.
const EX3 = capacityInfo(2 ** 4, 8);

// Exercise 1: read 110 from the starting table.
const EX1 = createMemory(WORDS, WIDTH, INITIAL).read(0b110);

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Mô tả</strong> sơ đồ khối của một bộ nhớ: bus địa chỉ, mạch giải mã, ma trận nhớ, bus dữ liệu và tín hiệu điều khiển đọc/ghi." }),
        el("li", { html: "<strong>Thực hiện</strong> từng bước một thao tác <em>ghi</em> và một thao tác <em>đọc</em> trên bộ nhớ nhỏ, rồi dự đoán đúng nội dung ô nhớ sau đó." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao ghi làm mất dữ liệu cũ còn đọc thì không phá dữ liệu." }),
        el("li", { html: "<strong>Phân biệt</strong> RAM với ROM, bộ nhớ bay hơi với không bay hơi." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại hai ý của bài trước: <em>ô nhớ</em> là nhóm bit có chung một địa chỉ, và <em>số ô = 2<sup>N</sup></em> với N là số đường địa chỉ. Bài cũng dùng bộ giải mã (decoder) n → 2<sup>n</sup> mà bạn đã học ở chương mạch tổ hợp.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cất một tờ giấy vào ngăn số 5",
      p("Bạn có một cái tủ 8 ngăn kéo, đánh số 0 đến 7. Bạn muốn cất một tờ giấy vào <strong>ngăn 5</strong>. Để người giúp việc làm đúng, bạn phải nói cho họ <strong>ba điều</strong>:"),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Ngăn nào?</strong> (số 5)" }),
        el("li", { html: "<strong>Cất cái gì?</strong> (tờ giấy)" }),
        el("li", { html: "<strong>Làm gì?</strong> Lệnh “cất vào” hay lệnh “lấy ra xem”." }),
      ]),
      p("Bộ nhớ trong máy tính cần đúng ba thông tin đó. Chúng có tên kỹ thuật: <strong>địa chỉ</strong> (ngăn nào), <strong>dữ liệu</strong> (cất cái gì) và <strong>tín hiệu điều khiển</strong> đọc hoặc ghi (làm gì)."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "trong tủ thật, bạn cất tờ giấy mới lên trên thì tờ cũ vẫn nằm đó. Trong bộ nhớ, mỗi ô chỉ chứa <strong>đúng một giá trị</strong>: ghi giá trị mới vào là giá trị cũ <strong>biến mất</strong>. Ngược lại, “lấy ra xem” trong bộ nhớ giống như <em>chụp ảnh</em> tờ giấy: tờ giấy gốc vẫn nằm yên trong ngăn." }),
      ]),
      p("<strong>Tóm ý:</strong> mọi thao tác với bộ nhớ đều trả lời ba câu hỏi: ô nào, dữ liệu gì, đọc hay ghi."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: bus, giải mã địa chỉ, ghi, đọc, RAM và ROM",

      // --- 3a. Bus ---
      el("h3", { text: "Bus: các dây đi song song" }),
      p("<strong>Bus</strong> là một nhóm dây dẫn đặt song song, mỗi dây chở đúng <strong>1 bit</strong>. Một bộ nhớ có ba loại bus:"),
      tableCard(
        ["Bus", "Số dây", "Hướng", "Chở gì"],
        [
          ["<strong>Bus địa chỉ</strong> (address bus)", "N", "một chiều, đi <em>vào</em> bộ nhớ", "địa chỉ của ô cần truy cập, " + sig("A", false, 0) + "…A<sub>N−1</sub>"],
          ["<strong>Bus dữ liệu</strong> (data bus)", "bằng độ rộng từ", "<em>hai chiều</em>: vào khi ghi, ra khi đọc", "nội dung của ô nhớ, " + sig("D", false, 0) + "…"],
          ["<strong>Bus điều khiển</strong> (control bus)", "ít dây", "vào bộ nhớ", "lệnh: đọc hay ghi"],
        ],
        { wide: true },
      ),
      p("Chữ “A” là Address (địa chỉ), chữ “D” là Data (dữ liệu), số nhỏ phía dưới là số thứ tự bit, <strong>đánh số từ 0</strong>; " + sig("A", false, 0) + " là bit địa chỉ thấp nhất."),
      exampleCard("Ví dụ minh hoạ 1: đếm số dây của bộ nhớ 8 × 8", {
        given: "Bộ nhớ có " + WORDS + " ô, mỗi ô " + WIDTH + " bit (viết " + WORDS + " × " + WIDTH + "). Bus địa chỉ và bus dữ liệu cần bao nhiêu dây?",
        steps: [
          ["Số ô là " + WORDS + ". Tìm N sao cho 2<sup>N</sup> = " + WORDS + ": N = " + CAP.lines + ".", "Ở bài trước ta có số ô = 2<sup>N</sup>; N dây địa chỉ tạo được đúng 2<sup>N</sup> địa chỉ khác nhau."],
          ["Bus địa chỉ: " + CAP.lines + " dây, " + sig("A", false, 0) + "…" + sig("A", false, CAP.lines - 1) + ".", "Mỗi dây là một bit của địa chỉ, và địa chỉ nhị phân " + CAP.lines + " bit biểu diễn được các số từ 0 đến " + CAP.maxAddress + "."],
          ["Bus dữ liệu: " + WIDTH + " dây, " + sig("D", false, 0) + "…" + sig("D", false, WIDTH - 1) + ".", "Mỗi lần truy cập một ô, ta đọc hoặc ghi cả " + WIDTH + " bit của ô đó cùng lúc, mỗi bit một dây."],
        ],
        result: CAP.lines + " dây địa chỉ và " + WIDTH + " dây dữ liệu (cộng thêm dây điều khiển).",
        check: "2<sup>" + CAP.lines + "</sup> = " + 2 ** CAP.lines + " = số ô. Tổng dung lượng " + CAP.bits + " bit = " + CAP.bytes + " byte.",
        mistake: "Nhầm số dây địa chỉ với số ô (viết “8 dây địa chỉ”). Số dây là N = log<sub>2</sub>(số ô), không phải số ô.",
      }),
      tryCard("Bộ nhớ 16 × 4 cần bao nhiêu dây địa chỉ và bao nhiêu dây dữ liệu?", "4 dây địa chỉ (2<sup>4</sup> = 16) và 4 dây dữ liệu (mỗi ô 4 bit)."),
      p("<strong>Tóm ý:</strong> bus địa chỉ chọn ô, bus dữ liệu chở bit, bus điều khiển ra lệnh. Chỉ bus dữ liệu đi hai chiều."),

      // --- 3b. Decoder ---
      el("h3", { text: "Mạch giải mã địa chỉ: biến số thành một ngăn được chọn" }),
      p("Dây địa chỉ chỉ chở một số nhị phân. Ma trận nhớ lại cần <strong>một dây riêng cho mỗi ô</strong> để bật đúng ô đó. Việc chuyển từ số sang “một dây được bật” do <strong>mạch giải mã địa chỉ</strong> làm. Đó chính là <strong>decoder N → 2<sup>N</sup></strong> bạn đã học: N dây vào, 2<sup>N</sup> ngõ ra, tại mỗi thời điểm chỉ <strong>một</strong> ngõ ra bằng 1. Ta gọi ngõ ra thứ k là Y<sub>k</sub>; Y<sub>k</sub> = 1 nghĩa là ô số k <em>được chọn</em>."),
      exampleCard("Ví dụ minh hoạ 2: decoder 3 → 8 với địa chỉ " + bin(DEC_ADDR, RW_N), {
        given: "Đặt " + sig("A", false, 2) + sig("A", false, 1) + sig("A", false, 0) + " = " + bin(DEC_ADDR, RW_N) + " vào decoder 3 → 8. Ngõ ra nào bằng 1?",
        steps: [
          ["Đổi địa chỉ sang thập phân: " + bin(DEC_ADDR, RW_N) + "<sub>2</sub> = 1×4 + 0×2 + 1×1 = " + DEC_ADDR + ".", "Mỗi decoder bật ngõ ra có số thứ tự bằng giá trị của mã vào."],
          ["Bật Y<sub>" + DEC_ADDR + "</sub> = 1; mọi ngõ ra còn lại bằng 0.", "Decoder chỉ có đúng một ngõ ra tích cực với mỗi mã vào."],
          ["Y<sub>7</sub>…Y<sub>0</sub> = " + DEC_OUT.slice().reverse().join(""), "Viết từ Y<sub>7</sub> sang Y<sub>0</sub> thì bit 1 nằm ở vị trí thứ " + DEC_ADDR + " tính từ bên phải."],
        ],
        result: "Chỉ Y<sub>" + DEC_ADDR + "</sub> = 1 ⇒ ô nhớ số " + DEC_ADDR + " (hàng " + bin(DEC_ADDR, RW_N) + ") được chọn.",
        check: "Tổng các ngõ ra = " + DEC_OUT.reduce((a, b) => a + b, 0) + " (đúng một ngõ ra bật). Ngõ ra bật là chỉ số " + DEC_OUT.indexOf(1) + ", khớp với giá trị địa chỉ " + DEC_ADDR + ".",
        mistake: "Cho rằng địa chỉ 101 bật cả ba ô 1, 0, 1. Decoder bật <strong>một</strong> ô duy nhất, ô có số thứ tự là giá trị cả mã 101.",
      }),
      tryCard("Địa chỉ " + sig("A", false, 2) + sig("A", false, 1) + sig("A", false, 0) + " = 011. Ngõ ra Y nào bằng 1?", "011<sub>2</sub> = 3 nên Y<sub>3</sub> = 1, các ngõ ra khác bằng 0."),
      p("<strong>Tóm ý:</strong> mạch giải mã là decoder N → 2<sup>N</sup>; nó biến N bit địa chỉ thành “đúng một dây chọn ô”. Ma trận nhớ chỉ làm việc với ô đang được chọn."),

      // --- 3c. Ghi và đọc ---
      el("h3", { text: "Hai thao tác cơ bản: ghi và đọc" }),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("h3", { text: "Ghi (write)", style: { marginTop: 0 } }),
          el("ol", { class: "small", style: { lineHeight: "1.7", paddingLeft: "18px", margin: 0 } }, [
            el("li", { html: "Đặt địa chỉ lên bus địa chỉ; decoder chọn ô." }),
            el("li", { html: "Đặt dữ liệu cần ghi lên bus dữ liệu." }),
            el("li", { html: "Phát lệnh ghi. Dữ liệu được chép vào ô." }),
          ]),
          el("p", { class: "small", html: "<strong>Hệ quả:</strong> dữ liệu cũ trong ô bị <strong>ghi đè</strong> (overwrite), mất hẳn." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("h3", { text: "Đọc (read)", style: { marginTop: 0 } }),
          el("ol", { class: "small", style: { lineHeight: "1.7", paddingLeft: "18px", margin: 0 } }, [
            el("li", { html: "Đặt địa chỉ lên bus địa chỉ; decoder chọn ô." }),
            el("li", { html: "Phát lệnh đọc." }),
            el("li", { html: "Nội dung ô được <em>chép</em> ra bus dữ liệu." }),
          ]),
          el("p", { class: "small", html: "<strong>Hệ quả:</strong> ô <strong>vẫn giữ nguyên</strong> nội dung, đọc bao nhiêu lần cũng vậy." }),
        ]),
      ]),
      p("Lệnh đọc/ghi thường đi trên <strong>một dây điều khiển</strong>. Nhiều tài liệu đặt tên dây này là <strong>R/" + ov("W") + "</strong>: khi R/" + ov("W") + " = 1 là <em>đọc</em> (R = Read), khi R/" + ov("W") + " = 0 là <em>ghi</em> (" + ov("W") + " có gạch trên nghĩa là Write tích cực ở mức thấp). Trong phần minh họa ta dùng hai nút “Ghi” và “Đọc” thay cho dây này, còn dây điều khiển thật của chip sẽ học kỹ ở bài về SRAM không đồng bộ."),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Nhớ nhanh: " }),
        el("span", { html: "<strong>Ghi = đổi nội dung ô. Đọc = chỉ sao chép nội dung ô ra bus.</strong> Ghi đi vào bộ nhớ, đọc đi ra khỏi bộ nhớ. Ví dụ ngay ở phần sau sẽ chạy từng bước cả hai thao tác trên một bộ nhớ " + WORDS + " × " + WIDTH + "." }),
      ]),

      // --- 3d. RAM và ROM ---
      el("h3", { text: "RAM và ROM" }),
      p("Có hai họ bộ nhớ chính, phân biệt bằng <strong>hai câu hỏi</strong>: ghi được không, và có mất dữ liệu khi tắt điện không?"),
      tableCard(
        ["", "RAM", "ROM"],
        [
          ["Tên đầy đủ", "Random-Access Memory", "Read-Only Memory"],
          ["Ghi được không?", "<strong>Đọc và ghi</strong> tự do, nhiều lần", "Dữ liệu cố định, chỉ <strong>đọc</strong> trong hoạt động bình thường"],
          ["Khi mất điện", "<strong>Mất dữ liệu</strong>: bộ nhớ <em>bay hơi</em> (volatile)", "<strong>Giữ dữ liệu</strong>: bộ nhớ <em>không bay hơi</em> (non-volatile)"],
          ["Dùng để", "dữ liệu tạm khi máy đang chạy", "chương trình, dữ liệu cố định cần có ngay khi bật nguồn"],
        ],
        { wide: true },
      ),
      p("<strong>bay hơi (volatile):</strong> dữ liệu biến mất khi ngắt nguồn điện. <strong>không bay hơi (non-volatile):</strong> dữ liệu còn nguyên khi ngắt nguồn."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Hiểu lầm hay gặp: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "<strong>“Random access” không phải “ngẫu nhiên”.</strong> Nó nghĩa là truy cập <em>ô bất kỳ</em> với thời gian như nhau, không cần đi qua các ô trước nó. ROM cũng truy cập kiểu này." }),
          el("li", { html: "<strong>ROM vẫn có địa chỉ.</strong> Muốn đọc ô nào cũng phải đặt địa chỉ và qua decoder. Khác biệt chính giữa RAM và ROM là <em>ghi được hay không</em> và <em>có bay hơi hay không</em>." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> RAM: đọc/ghi, bay hơi. ROM: chủ yếu đọc, không bay hơi. Ví dụ từng bước cho phần RAM và ROM nằm ở mục tiếp theo."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const startRows = INITIAL.map((v, a) => [bin(a, RW_N), nib(v)]);
  const writeRows = INITIAL.map((_, a) => {
    const changed = a === WRITE_ADDR;
    return [bin(a, RW_N), show(beforeWrite[a]), changed ? "<strong>" + show(afterWrite[a]) + "</strong>" : show(afterWrite[a]), changed ? "đổi" : "giữ"];
  });

  container.appendChild(
    section(
      "Ví dụ từng bước: ghi, đọc, đọc lại, mất điện",
      p("Ta dùng một bộ nhớ " + WORDS + " × " + WIDTH + " (" + WORDS + " ô, mỗi ô " + WIDTH + " bit, địa chỉ 3 bit). Nội dung lúc đầu:"),
      tableCard(["Địa chỉ", "Nội dung"], startRows),
      p("<span class='small text-2'>Các bảng ở đây chỉ dùng để học; chúng cũng là nội dung ban đầu của bộ nhớ trong phần minh họa tương tác ở mục sau.</span>"),

      exampleCard("Ví dụ minh hoạ 3: ghi " + nib(bin(WRITE_DATA, WIDTH)) + " vào địa chỉ " + bin(WRITE_ADDR, RW_N), {
        given: "Bộ nhớ ở bảng trên. Ghi dữ liệu " + nib(bin(WRITE_DATA, WIDTH)) + " vào ô có địa chỉ " + bin(WRITE_ADDR, RW_N) + ". Nội dung cả 8 ô sau đó là gì?",
        steps: [
          ["Đặt " + bin(WRITE_ADDR, RW_N) + " lên bus địa chỉ. Decoder 3 → 8 bật Y<sub>" + WRITE_ADDR + "</sub>.", "Giá trị " + bin(WRITE_ADDR, RW_N) + "<sub>2</sub> = " + WRITE_ADDR + ", nên ô số " + WRITE_ADDR + " được chọn; bảy ô còn lại không được chọn."],
          ["Đặt " + nib(bin(WRITE_DATA, WIDTH)) + " lên bus dữ liệu (8 dây).", "Chỉ khi dữ liệu đã có mặt trên bus thì lệnh ghi mới có gì để chép."],
          ["Phát lệnh ghi. Ô " + bin(WRITE_ADDR, RW_N) + " đổi từ " + show(oldAtWrite) + " thành " + show(WRITE_DATA) + ".", "Lệnh ghi chép dữ liệu trên bus vào <em>ô đang được chọn</em>, ghi đè giá trị cũ."],
          ["Bảy ô còn lại giữ nguyên.", "Chúng không được decoder chọn nên không nhận lệnh ghi."],
        ],
        result: "Ô " + bin(WRITE_ADDR, RW_N) + " = <strong>" + show(afterWrite[WRITE_ADDR]) + "</strong>; " + unchangedCount + " ô còn lại không đổi.",
        check: "So sánh bảng trước và sau: đúng " + (WORDS - unchangedCount) + " hàng khác nhau (hàng " + bin(WRITE_ADDR, RW_N) + "). Giá trị cũ " + show(oldAtWrite) + " không còn xuất hiện ở đâu.",
        mistake: "Nghĩ rằng giá trị cũ được “dời” sang ô khác hoặc vẫn còn đâu đó. Ghi là ghi đè, giá trị cũ mất.",
      }),
      tableCard(["Địa chỉ", "Trước khi ghi", "Sau khi ghi", ""], writeRows),
      tryCard("Từ bộ nhớ ban đầu, ghi " + show(0b00001111) + " vào địa chỉ 010 rồi <strong>đọc</strong> địa chỉ 010 <strong>hai lần liên tiếp</strong>. Mỗi lần đọc ra gì?", "Cả hai lần đều ra <strong>" + show(tryRead1) + "</strong> (lần thứ hai: " + show(tryRead2) + "). Ghi đã thay " + show(0b11110000) + " bằng " + show(0b00001111) + ", còn đọc không làm đổi gì nên hai lần giống nhau."),

      exampleCard("Ví dụ minh hoạ 4: đọc địa chỉ " + bin(READ_ADDR, RW_N), {
        given: "Bộ nhớ ở bảng ban đầu (xét lại từ đầu, chưa ghi gì). Đọc ô có địa chỉ " + bin(READ_ADDR, RW_N) + ".",
        steps: [
          ["Đặt " + bin(READ_ADDR, RW_N) + " lên bus địa chỉ. Decoder bật Y<sub>" + READ_ADDR + "</sub>.", "Giống thao tác ghi: địa chỉ luôn là bước đầu tiên để chọn ô."],
          ["Phát lệnh đọc.", "Lệnh đọc cho phép nội dung của ô được chọn đi ra bus dữ liệu."],
          ["Bus dữ liệu = " + show(INITIAL.map((s) => parseInt(s, 2))[READ_ADDR]) + ".", "Đây là bản sao của nội dung ô số " + READ_ADDR + " trong bảng ban đầu."],
          ["Kiểm tra ô " + bin(READ_ADDR, RW_N) + ": vẫn là " + show(stillAfterRead) + ".", "Đọc chỉ chép ra bus, không có đường nào làm đổi nội dung ô."],
        ],
        result: "Bus dữ liệu = <strong>" + show(INITIAL.map((s) => parseInt(s, 2))[READ_ADDR]) + "</strong>; ô " + bin(READ_ADDR, RW_N) + " vẫn là " + show(stillAfterRead) + ".",
        check: "Đối chiếu bảng ban đầu hàng " + bin(READ_ADDR, RW_N) + ": " + INITIAL[READ_ADDR].replace(/(.{4})(?=.)/g, "$1 ") + ". Trùng với giá trị bus, và trùng với nội dung ô sau khi đọc.",
        mistake: "Nghĩ rằng đọc “lấy đi” dữ liệu nên ô sẽ trống. Đọc là sao chép, ô vẫn nguyên.",
      }),

      exampleCard("Ví dụ minh hoạ 5: đọc lại địa chỉ " + bin(WRITE_ADDR, RW_N) + " sau khi đã ghi (Ví dụ 3)", {
        given: "Bộ nhớ sau Ví dụ 3 (ô " + bin(WRITE_ADDR, RW_N) + " đã được ghi " + show(WRITE_DATA) + "). Đọc ô " + bin(WRITE_ADDR, RW_N) + ". Ra giá trị cũ hay mới?",
        steps: [
          ["Đặt " + bin(WRITE_ADDR, RW_N) + " lên bus địa chỉ, phát lệnh đọc.", "Giống mọi lần đọc."],
          ["Nội dung ô hiện nay là " + show(afterWrite[WRITE_ADDR]) + ".", "Ô chỉ nhớ giá trị ghi gần nhất; giá trị cũ " + show(oldAtWrite) + " đã bị ghi đè."],
          ["Bus dữ liệu = " + show(readAgain) + ".", "Đọc chép nội dung hiện tại ra bus."],
        ],
        result: "Đọc ra <strong>" + show(readAgain) + "</strong> (giá trị mới).",
        check: "Giá trị đọc ra bằng đúng giá trị đã ghi ở Ví dụ 3 (" + show(WRITE_DATA) + "): ghi rồi đọc lại cùng địa chỉ cho lại đúng dữ liệu đã ghi, đó là cách ta kiểm tra bộ nhớ hoạt động.",
      }),

      exampleCard("Ví dụ minh hoạ 6: ngắt điện rồi bật lại, RAM và ROM khác nhau thế nào?", {
        given: "Hai bộ nhớ " + WORDS + " × " + WIDTH + " cùng chứa nội dung ở bảng ban đầu: một bộ là RAM, một bộ là ROM. Ngắt nguồn điện rồi bật lại. Đọc ô " + bin(READ_ADDR, RW_N) + " của từng bộ nhớ.",
        steps: [
          ["RAM bay hơi: khi mất điện mọi ô mất giá trị.", "RAM giữ bit nhờ nguồn điện cấp liên tục cho các tế bào; hết điện thì bit biến mất."],
          ["Sau khi bật lại, đọc ô " + bin(READ_ADDR, RW_N) + " của RAM: giá trị không còn đáng tin (hiển thị " + show(ramMem.read(READ_ADDR)) + ").", "Dữ liệu cũ đã mất; muốn dùng lại phải ghi lại từ đầu."],
          ["ROM không bay hơi: ô " + bin(READ_ADDR, RW_N) + " vẫn là " + show(romMem.read(READ_ADDR)) + ".", "Dữ liệu của ROM nằm trong cấu trúc vật lý của chip, không phụ thuộc điện nuôi liên tục."],
        ],
        result: "RAM: dữ liệu mất. ROM: dữ liệu còn <strong>" + show(romMem.read(READ_ADDR)) + "</strong>.",
        check: "Đếm ô còn dữ liệu sau khi mất điện: RAM " + ramMem.cells.filter((v) => v != null).length + " / " + WORDS + ", ROM " + romMem.cells.filter((v) => v != null).length + " / " + WORDS + ".",
        mistake: "Cho rằng “bay hơi” nghĩa là chậm hay dễ hỏng. Nó chỉ nói về việc có mất dữ liệu khi ngắt điện hay không.",
      }),
      tryCard("Một máy tính vừa bật điện. Chương trình khởi động (chạy ngay khi bật) nên đặt trong RAM hay ROM? Vì sao?", "Trong <strong>ROM</strong>: lúc vừa bật điện RAM còn trống (hoặc giá trị bất kỳ), còn ROM đã chứa sẵn chương trình."),
      p("<strong>Tóm ý:</strong> ghi = chọn ô, đưa dữ liệu lên bus, phát lệnh; đọc = chọn ô, phát lệnh, nhận dữ liệu từ bus. Ghi thay đổi ô, đọc thì không. RAM mất dữ liệu khi tắt điện, ROM giữ lại."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tự ghi và đọc bộ nhớ",
      el("h3", { text: "A. RAM " + WORDS + " × " + WIDTH }),
      p("<strong>Cách dùng:</strong> (1) bật/tắt các công tắc " + sig("A", false, 2) + sig("A", false, 1) + sig("A", false, 0) + " để chọn địa chỉ và quan sát ngõ ra decoder Y sáng lên, hàng được chọn có viền màu; (2) bật/tắt công tắc " + sig("D", false, 7) + "…" + sig("D", false, 0) + " để tạo dữ liệu; (3) bấm <strong>Ghi</strong> hoặc <strong>Đọc</strong>."),
      p("<strong>Hãy dự đoán trước:</strong> tick “Chế độ dự đoán khi đọc”, gõ 8 bit bạn nghĩ sẽ đọc ra, rồi bấm Đọc để đối chiếu. Khi ghi, các bit thay đổi được tô đỏ trong 1 giây để bạn <em>thấy</em> dữ liệu cũ bị ghi đè."),
      memoryRWWidget({ words: WORDS, width: WIDTH, initial: INITIAL, mode: "ram", controlStyle: "buttons", showDecoder: true }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Chọn địa chỉ 101, đặt dữ liệu " + show(WRITE_DATA) + ", bấm Ghi. Chuyển sang địa chỉ khác rồi quay lại 101 và bấm Đọc: có ra " + show(WRITE_DATA) + " không?" }),
          el("li", { html: "Bấm Đọc ba lần liên tiếp ở cùng một địa chỉ. Nội dung ô có thay đổi không?" }),
          el("li", { html: "Bấm <strong>Mất điện</strong> rồi đọc một ô bất kỳ. Dấu ? nghĩa là dữ liệu đã mất. Bấm <strong>Khôi phục</strong> để quay lại nội dung ban đầu." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> địa chỉ (qua decoder) chọn đúng một hàng; Ghi đưa dữ liệu bên ngoài vào hàng đó; Đọc chép hàng đó ra thanh ghi dữ liệu; Mất điện xóa RAM."),

      el("h3", { text: "B. Cùng nội dung nhưng là ROM" }),
      p("Bây giờ cùng bộ nhớ nhưng ở chế độ <strong>ROM</strong>: nút Ghi bị khóa. <strong>Hãy thử:</strong> đọc vài địa chỉ, rồi bấm <strong>Mất điện</strong> và đọc lại. Dữ liệu ROM còn nguyên, khác hẳn RAM ở phần A."),
      memoryRWWidget({ words: WORDS, width: WIDTH, initial: INITIAL, mode: "rom", controlStyle: "buttons", showDecoder: true }),
      p("<strong>Tóm ý:</strong> ROM vẫn có địa chỉ và decoder như RAM, chỉ khác ở chỗ không ghi được trong hoạt động bình thường và không mất dữ liệu khi tắt điện."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("memory-read-write", [
      {
        prompt: "Sau khi đọc một ô nhớ, nội dung ô đó:",
        options: [{ label: "Bị xóa về 0" }, { label: "Bị đảo bit" }, { label: "Vẫn giữ nguyên" }, { label: "Không xác định" }],
        answer: 2,
        hint: "Đọc là sao chép ra bus dữ liệu hay là lấy đi?",
        explanation: "Đọc chỉ chép nội dung của ô ra bus dữ liệu; ô không bị thay đổi. Chỉ thao tác ghi mới đổi nội dung ô.",
      },
      {
        prompt: "Bus nào là bus <strong>hai chiều</strong>?",
        options: [{ label: "Bus địa chỉ" }, { label: "Bus dữ liệu" }, { label: "Cả hai" }, { label: "Không bus nào" }],
        answer: 1,
        hint: "Dữ liệu đi vào khi ghi và đi ra khi đọc.",
        explanation: "Bus dữ liệu đi vào bộ nhớ khi ghi và đi ra khi đọc nên hai chiều. Bus địa chỉ luôn đi vào bộ nhớ (một chiều).",
      },
      {
        prompt: "Chức năng của các đường địa chỉ là:",
        options: [
          { label: "Mang dữ liệu cần ghi" },
          { label: "Cho phép đọc" },
          { label: "Cho phép ghi" },
          { label: "Mang địa chỉ để chọn ô nhớ" },
        ],
        answer: 3,
        hint: "Nhớ ba câu hỏi: ô nào, dữ liệu gì, đọc hay ghi.",
        explanation: "Đường địa chỉ trả lời câu “ô nào”. Dữ liệu đi trên bus dữ liệu; lệnh đọc/ghi đi trên đường điều khiển.",
      },
      {
        prompt: "ROM là bộ nhớ:",
        options: [{ label: "Không bay hơi" }, { label: "Bay hơi" }, { label: "Đọc và ghi tự do như RAM" }, { label: "Chỉ ghi, không đọc được" }],
        answer: 0,
        hint: "Chuyện gì xảy ra với dữ liệu ROM khi tắt điện?",
        explanation: "ROM giữ dữ liệu khi mất điện (không bay hơi) và chủ yếu để đọc. Phương án “chỉ ghi” sai vì ROM tồn tại để được đọc.",
      },
      {
        prompt: "Vì sao bộ nhớ cần mạch giải mã địa chỉ?",
        options: [
          { label: "Để tăng tốc độ đọc" },
          { label: "Để chọn đúng 1 trong 2<sup>N</sup> ô từ N bit địa chỉ" },
          { label: "Để lưu dữ liệu" },
          { label: "Để đổi bus một chiều thành hai chiều" },
        ],
        answer: 1,
        hint: "Decoder biến một số nhị phân thành đúng một dây được bật.",
        explanation: "N bit địa chỉ chỉ là một số; ma trận cần một dây chọn riêng cho từng ô. Decoder N → 2<sup>N</sup> làm việc chuyển đó. Nó không lưu dữ liệu và không liên quan đến hướng của bus.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Dùng bảng nội dung ban đầu ở mục “Ví dụ từng bước” cho các bài cần số liệu. Hãy tự làm trước, mở gợi ý khi cần, và chỉ mở đáp án để kiểm tra."),
      exercise(
        "Bài 1 (dễ): đọc một ô",
        "Từ bộ nhớ " + WORDS + " × " + WIDTH + " ban đầu, đọc địa chỉ 110. Bus dữ liệu có giá trị gì?",
        ["Địa chỉ 110 là số mấy? Tìm hàng đó trong bảng ban đầu."],
        "110<sub>2</sub> = 6, hàng 110 trong bảng ban đầu. Đáp án: <strong>" + show(EX1) + "</strong>.",
      ),
      exercise(
        "Bài 2 (vừa): ghi rồi đọc, hai lần",
        "Thực hiện lần lượt trên địa chỉ 000: (1) ghi 1111 1111; (2) đọc; (3) ghi 0000 0000; (4) đọc. Liệt kê giá trị trên bus dữ liệu ở mỗi bước.",
        ["Mỗi lần ghi, giá trị cũ của ô có còn ảnh hưởng gì đến lần đọc sau không?", "Đọc luôn cho ra giá trị ghi gần nhất tại địa chỉ đó."],
        "Bus dữ liệu: bước 1 (ghi) <strong>" + show(ex2Steps[0]) + "</strong>; bước 2 (đọc) <strong>" + show(ex2Steps[1]) + "</strong>; bước 3 (ghi) <strong>" + show(ex2Steps[2]) + "</strong>; bước 4 (đọc) <strong>" + show(ex2Steps[3]) + "</strong>. Lần ghi thứ hai ghi đè hẳn lần ghi thứ nhất.",
      ),
      exercise(
        "Bài 3 (vừa): đọc thông số bộ nhớ",
        "Một bộ nhớ có bus địa chỉ 4 dây và bus dữ liệu 8 dây. Decoder bên trong là loại nào (mấy → mấy)? Bộ nhớ có bao nhiêu ô, mỗi ô bao nhiêu bit?",
        ["Decoder có số ngõ vào bằng số dây địa chỉ.", "Số ô = 2 mũ số dây địa chỉ."],
        "Decoder <strong>" + EX3.lines + " → " + EX3.words + "</strong>. Bộ nhớ có <strong>" + EX3.words + " ô × " + EX3.width + " bit</strong> (" + EX3.bits + " bit = " + EX3.bytes + " byte).",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời): RAM hay ROM?",
        "Máy tính cần có chương trình sẵn trong bộ nhớ ngay khi vừa bật điện. Nên đặt chương trình khởi động đó trong RAM hay ROM? Vì sao máy vẫn cần cả RAM? Hãy giải thích bằng lời của bạn.",
        [
          "Chuyện gì xảy ra với dữ liệu trong RAM khi tắt máy?",
          "Khi chương trình đang chạy, nó cần lưu kết quả tạm. Bộ nhớ nào ghi được nhiều lần?",
        ],
        "Chương trình khởi động phải nằm trong <strong>ROM</strong> vì ROM không bay hơi: tắt điện rồi bật lại, chương trình vẫn còn. Nếu để trong RAM thì mất sạch khi tắt máy. Máy vẫn cần <strong>RAM</strong> vì RAM ghi được nhiều lần và nhanh, phù hợp để lưu dữ liệu và kết quả tạm khi chương trình đang chạy; ROM thì không ghi lại thoải mái được.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mọi truy cập bộ nhớ cần ba thứ: <strong>địa chỉ</strong> (ô nào), <strong>dữ liệu</strong> (cái gì), <strong>tín hiệu điều khiển</strong> (đọc hay ghi). Tương ứng ba bus: địa chỉ (một chiều), dữ liệu (hai chiều), điều khiển.",
        "<strong>Mạch giải mã</strong> (decoder N → 2<sup>N</sup>) biến N bit địa chỉ thành đúng một dây chọn ô.",
        "<strong>Ghi</strong> đặt dữ liệu mới vào ô và <strong>ghi đè</strong> dữ liệu cũ; <strong>đọc</strong> chỉ chép nội dung ô ra bus, ô giữ nguyên.",
        "<strong>RAM</strong>: đọc/ghi, bay hơi (mất dữ liệu khi tắt điện). <strong>ROM</strong>: chủ yếu đọc, không bay hơi. Cả hai đều có địa chỉ và truy cập ô bất kỳ.",
        "Bài kế tiếp (bài 82): bên trong một tế bào RAM là gì? Ta sẽ xem tế bào SRAM dùng flip-flop để nhớ 1 bit.",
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

// Simple table. rows = array of arrays (html strings).
function tableCard(head, rows, { wide = false } = {}) {
  return el("div", { style: { overflowX: "auto", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: wide ? "100%" : "auto", minWidth: "240px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => el("td", {
        class: wide ? "" : "mono",
        style: { textAlign: wide ? "left" : "center" },
        html: String(c),
      }))))),
    ]),
  ]);
}
