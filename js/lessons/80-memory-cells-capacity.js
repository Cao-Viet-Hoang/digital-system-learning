// Lesson 80: Tế bào nhớ, ô nhớ và dung lượng bộ nhớ (C12-L1).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { capacityCalc, capacityInfo, addrLines, formatWords, bin, hex } from "../utils/memory.js";

export default {
  id: "memory-cells-capacity",
  order: 80,
  title: "Tế bào nhớ, ô nhớ và dung lượng bộ nhớ",
  subtitle: "Bộ nhớ là một “tủ ngăn kéo” khổng lồ: mỗi ngăn có số nhà riêng và chứa một nhóm bit.",
  objective:
    "Phân biệt tế bào nhớ (1 bit) với ô nhớ (một nhóm bit có chung địa chỉ); đọc được ký hiệu dung lượng “số ô × số bit”; tính số đường địa chỉ N từ số ô (số ô = 2^N) và ngược lại; đổi dung lượng sang bit, byte, K, M.",
  render,
};

// Space-separated thousands: 16384 -> "16 384" (display only).
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// ---- Numbers used on screen, all derived by code from memory.js ----
const ORG = [
  { words: 8, bits: 8 },
  { words: 16, bits: 4 },
  { words: 64, bits: 1 },
].map((o) => capacityInfo(o.words, o.bits));
const C_1024x8 = capacityInfo(1024, 8);
const C_32Kx8 = capacityInfo(32 * 1024, 8);
const C_2Kx8 = capacityInfo(2 * 1024, 8);
const C_64Kx1 = capacityInfo(64 * 1024, 1);
const C_1Mx4 = capacityInfo(1024 * 1024, 4);
const C_16Kx4 = capacityInfo(16 * 1024, 4);
const C_8Kx8 = capacityInfo(8 * 1024, 8);
const C_4Kx4 = capacityInfo(4 * 1024, 4);

// "A₀…A₉" for N address lines.
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n) => String(n).split("").map((c) => SUBS[+c]).join("");
const aRange = (n) => `A${sub(0)}…A${sub(n - 1)}`;

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Phân biệt</strong> tế bào nhớ (giữ đúng 1 bit) với ô nhớ (một nhóm bit có chung một địa chỉ)." }),
        el("li", { html: "<strong>Đọc</strong> ký hiệu dung lượng dạng “số ô × số bit mỗi ô”, ví dụ 1024 × 8." }),
        el("li", { html: "<strong>Tính</strong> số đường địa chỉ N từ số ô (số ô = 2<sup>N</sup>) và ngược lại." }),
        el("li", { html: "<strong>Đổi</strong> dung lượng sang bit, byte, K, M, và tránh nhầm K = 1024 với 1000." }),
      ]),
      p("<span class='small text-2'>Bài này chỉ nói về <em>cách tổ chức và đo kích thước</em> bộ nhớ. Việc đọc và ghi dữ liệu cụ thể thế nào sẽ học ở bài kế tiếp.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: cất 8 con số, lấy lại số thứ 5",
      p("Ở bài 66, một thanh ghi 8 bit giữ được <strong>một</strong> byte. Bây giờ máy tính cần nhớ <strong>8 con số</strong>, mỗi số là một byte (8 bit). Hai câu hỏi đặt ra:"),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "ta cất 8 con số đó ở đâu, và làm sao lấy lại <em>đúng số thứ 5</em> mà không đụng tới các số còn lại?" }),
      ]),
      el("h3", { text: "Phép ví von: tủ có 8 ngăn kéo" }),
      p("Hình dung một cái tủ có <strong>8 ngăn kéo</strong>, đánh số 0, 1, 2, …, 7. Mỗi ngăn chứa <strong>8 viên bi</strong>, mỗi viên là đen (0) hoặc trắng (1). Muốn lấy số thứ 5, bạn chỉ cần nói “mở ngăn số 5”, rồi nhìn 8 viên bi trong đó."),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "Một viên bi = một <strong>tế bào nhớ</strong> (giữ 1 bit)." }),
        el("li", { html: "Một ngăn kéo = một <strong>ô nhớ</strong> (nhóm bit mở cùng lúc)." }),
        el("li", { html: "Số ghi trên ngăn = <strong>địa chỉ</strong>." }),
        el("li", { html: "Cả cái tủ = <strong>bộ nhớ</strong>." }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ ví von khác thực tế: " }),
        el("span", { html: "ngăn kéo thật mở ra rồi bạn nhìn từng viên bi một. Trong bộ nhớ, <em>cả nhóm bit của một ô được đọc hoặc ghi cùng một lúc</em> qua các dây song song. Ngoài ra, địa chỉ của máy tính là số <em>nhị phân</em>, không phải nhãn dán tùy ý." }),
      ]),
      p("<strong>Tóm ý:</strong> bộ nhớ = rất nhiều ngăn có số thứ tự; muốn lấy dữ liệu chỉ cần nói số của ngăn. Phần còn lại của bài là gọi tên chính xác từng thành phần và đo kích thước của cái tủ."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  const gb30 = 2 ** 30;
  container.appendChild(
    section(
      "Khái niệm cốt lõi",

      // --- 3a. Tế bào nhớ, ô nhớ ---
      el("h3", { text: "Tế bào nhớ, ma trận và ô nhớ" }),
      el("ul", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Tế bào nhớ (memory cell)</strong>: phần tử nhỏ nhất của bộ nhớ, giữ <strong>đúng 1 bit</strong>. Bên trong nó là một mạch chốt (giống flip-flop ở bài 66) hoặc một tụ điện nhỏ; chi tiết ở các bài sau." }),
        el("li", { html: "<strong>Ma trận bộ nhớ (memory array)</strong>: các tế bào được xếp thành hàng và cột như ô vở, để dễ nối dây." }),
        el("li", { html: "<strong>Ô nhớ</strong> hay <strong>từ nhớ (memory location / word)</strong>: một nhóm tế bào được đọc hoặc ghi <strong>cùng lúc</strong> và có <strong>chung một địa chỉ</strong>." }),
        el("li", { html: "<strong>Độ rộng từ (word size)</strong>: số bit trong một ô. Hay gặp: 1 bit, 4 bit (nibble), 8 bit (byte), 16 bit, 32 bit." }),
      ]),
      p("Thanh ghi 8 bit ở bài 66 chính là <em>một</em> ô nhớ 8 bit: 8 tế bào dùng chung xung CK. Bộ nhớ khác thanh ghi ở chỗ nó có <em>rất nhiều</em> ô như vậy và dùng địa chỉ để chọn ô cần dùng."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp về tên gọi: " }),
        el("span", { html: "nhiều tài liệu gọi cả 1 bit là “ô nhớ”. Trong bài này (và cả chương), <strong>tế bào = 1 bit</strong>, còn <strong>ô nhớ = nhóm bit chung địa chỉ</strong>. Một ô 4 bit gồm <strong>4 tế bào</strong>, không phải 1." }),
      ]),
      exampleLine(
        "Ví dụ nhanh: một bộ nhớ gồm 4 ô, mỗi ô 8 bit có bao nhiêu tế bào?",
        "Mỗi ô có 8 tế bào (mỗi tế bào 1 bit), có 4 ô nên 4 × 8 = " + 4 * 8 + " tế bào.",
        "Kiểm tra: " + 4 * 8 + " tế bào × 1 bit = " + 4 * 8 + " bit, đúng bằng 4 byte (4 × 8 bit).",
      ),

      // --- 3b. Địa chỉ ---
      el("h3", { text: "Địa chỉ" }),
      p("<strong>Địa chỉ (address)</strong> là số thứ tự của một ô nhớ, <strong>đánh số từ 0</strong>. Máy tính viết địa chỉ bằng nhị phân (hoặc hex cho ngắn). Các đường dây mang địa chỉ vào bộ nhớ gọi là <strong>đường địa chỉ</strong>, đặt tên " + aRange(3) + " cho 3 đường, trong đó <strong>A" + sub(0) + " là bit thấp nhất (LSB)</strong>."),
      exampleLine(
        "Ví dụ nhanh: bộ nhớ có 8 ô, địa chỉ ô thứ 5 viết thế nào?",
        "Ô đánh số từ 0 đến 7, nên có 8 địa chỉ: " + [0, 1, 2, 3, 4, 5, 6, 7].map((a) => bin(a, 3)).join(", ") + ". Ô số 5 có địa chỉ " + bin(5, 3) + "₂ (A" + sub(2) + "A" + sub(1) + "A" + sub(0) + " = 1, 0, 1).",
        "Kiểm tra: " + bin(5, 3) + "₂ = 1×4 + 0×2 + 1×1 = 5. Ô đầu tiên có địa chỉ 000 (không phải 001), ô cuối là 111 = 7.",
      ),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "tưởng dải địa chỉ là 1 … 2<sup>N</sup>. Thực tế là <strong>0 … 2<sup>N</sup> − 1</strong>. Với 8 ô, ô cuối là địa chỉ 7, không phải 8." }),
      ]),

      // --- 3c. Dung lượng và công thức 2^N ---
      el("h3", { text: "Dung lượng và công thức số ô = 2^N" }),
      p("<strong>Dung lượng (capacity)</strong> là tổng lượng dữ liệu bộ nhớ lưu được. Ta ghi nó dưới dạng <strong>số ô × số bit mỗi ô</strong>. Ví dụ “16 × 4” là 16 ô, mỗi ô 4 bit. Tổng số bit chính là <strong>tích của hai số</strong> đó: 16 × 4 = " + 16 * 4 + " bit."),
      p("Còn <strong>N đường địa chỉ</strong> cho ta bao nhiêu ô? Mỗi đường mang 1 bit, nên N đường tạo ra <strong>2<sup>N</sup> địa chỉ khác nhau</strong> (như ở bài 07: N bit có 2<sup>N</sup> mẫu). Mỗi mẫu trỏ tới đúng một ô:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", overflowX: "auto", whiteSpace: "nowrap" } }, [
        el("span", { html: "số ô = 2<sup>N</sup> &nbsp;&nbsp;⇔&nbsp;&nbsp; N = log<sub>2</sub>(số ô)" }),
      ]),
      p("Chiều ngược lại hỏi: “2 mũ mấy thì bằng số ô?”. Công thức chỉ dùng được khi số ô là lũy thừa của 2; chip thật luôn được thiết kế như vậy."),
      exampleLine(
        "Ví dụ nhanh: 3 đường địa chỉ có bao nhiêu ô? Còn 16 ô thì cần mấy đường?",
        "Xuôi: 2³ = " + 2 ** 3 + " ô. Ngược: 2<sup>?</sup> = 16, mà 2⁴ = 16 nên N = " + addrLines(16) + " (" + aRange(4) + ").",
        "Kiểm tra: 4 đường có 2⁴ = 16 địa chỉ, từ 0000 đến 1111, đủ cho đúng 16 ô, không thừa không thiếu.",
      ),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "nhầm <strong>số ô</strong> với <strong>số đường địa chỉ</strong>. Bộ nhớ 256 ô <em>không</em> cần 256 đường; nó chỉ cần " + addrLines(256) + " đường vì 2<sup>" + addrLines(256) + "</sup> = 256. Mỗi đường thêm vào làm số ô <strong>gấp đôi</strong>." }),
      ]),

      // --- 3d. K, M, G ---
      el("h3", { text: "Tiền tố K, M, G trong bộ nhớ" }),
      p("Số ô thường rất lớn nên người ta viết gọn bằng tiền tố. Vì số ô là lũy thừa của 2, tiền tố cũng là lũy thừa của 2:"),
      tableCard(
        ["Tiền tố", "Giá trị", "Giá trị thập phân"],
        [
          ["K (kilo)", "2<sup>10</sup>", fmt(2 ** 10)],
          ["M (mega)", "2<sup>20</sup>", fmt(2 ** 20)],
          ["G (giga)", "2<sup>30</sup>", fmt(gb30)],
        ],
        { wide: true },
      ),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "dùng <strong>1K = 1000</strong>. Trong bộ nhớ, <strong>1K = 1024</strong>. Ngoài ra đừng lẫn <strong>bit</strong> với <strong>byte</strong> (1 byte = 8 bit): “Kb” là kilobit, “KB” là kilobyte." }),
      ]),
      p("Mẹo đổi nhanh: tách 2<sup>N</sup> = 2<sup>(10a + b)</sup> = 2<sup>b</sup> × (2<sup>10</sup>)<sup>a</sup>. Nghĩa là lấy N chia cho 10, phần dư là số mũ còn lại, phần nguyên cho biết dùng K, M hay G."),
      exampleLine(
        "Ví dụ nhanh: 2<sup>13</sup> ô là bao nhiêu K?",
        "13 = 10 + 3, nên 2<sup>13</sup> = 2³ × 2<sup>10</sup> = 8 × 1024 = " + fmt(8 * 1024) + " ô = " + formatWords(2 ** 13) + ".",
        "Kiểm tra: " + formatWords(2 ** 13) + " = 8 × 1024 = " + fmt(8192) + ", đúng bằng 2<sup>13</sup> = " + fmt(2 ** 13) + ". Nếu dùng 1K = 1000 sẽ ra 8000, sai.",
      ),
      p("<strong>Tóm ý:</strong> tế bào = 1 bit; ô nhớ = nhóm bit chung địa chỉ; dung lượng = số ô × bit mỗi ô; số ô = 2<sup>N</sup>; 1K = 1024."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  const rowBits = 3; // 8 x 8 matrix: 3 row bits + 3 column bits
  container.appendChild(
    section(
      "Ví dụ từng bước",

      exampleCard("Ví dụ 1: cùng 64 tế bào, ba cách tổ chức", {
        given: "Có 64 tế bào nhớ. Hãy gom chúng thành ô theo ba cách: ô 8 bit, ô 4 bit và ô 1 bit. Với mỗi cách, tìm số ô, số đường địa chỉ và tổng số bit.",
        steps: ORG.map((c) => [
          "Ô " + c.width + " bit: số ô = 64 ÷ " + c.width + " = " + c.words + ". Số đường địa chỉ: 2<sup>?</sup> = " + c.words + " ⇒ N = " + c.lines + ". Tổng bit = " + c.words + " × " + c.width + " = " + c.bits + ".",
          c.width === 8
            ? "Tổng tế bào chia đều cho mỗi ô, nên số ô = tổng tế bào ÷ bit mỗi ô."
            : c.width === 4
              ? "Cùng lập luận như trên; ô hẹp hơn thì có nhiều ô hơn, nên cần nhiều đường địa chỉ hơn."
              : "Ô chỉ có 1 bit thì mỗi tế bào là một ô riêng, nên có 64 địa chỉ khác nhau.",
        ]),
        result: "Ba cách tổ chức: 8 × 8 (3 đường), 16 × 4 (4 đường), 64 × 1 (6 đường); tổng bit luôn là " + ORG[0].bits + ".",
        check: "Tổng bit của cả ba cách đều bằng 64 (cùng số tế bào). Ô càng hẹp thì càng nhiều ô và càng cần nhiều đường địa chỉ: 8 → 16 → 64 ô ứng với 3 → 4 → 6 đường, và 2³ = 8, 2⁴ = 16, 2⁶ = 64 đều khớp.",
        mistake: "Nghĩ rằng cùng dung lượng thì cùng số đường địa chỉ. Số đường địa chỉ chỉ phụ thuộc vào <em>số ô</em>.",
      }),
      tableCard(
        ["Tổ chức", "Số ô", "Bit mỗi ô", "Số đường địa chỉ", "Tổng bit"],
        ORG.map((c) => [c.words + " × " + c.width, c.words, c.width, c.lines, c.bits]),
        { wide: true },
      ),
      tryCard("Có 32 tế bào. Tổ chức 8 × 4 cần bao nhiêu đường địa chỉ? Còn 32 × 1?", "8 ô ⇒ " + addrLines(8) + " đường; 32 ô ⇒ " + addrLines(32) + " đường (2⁵ = 32). Tổng bit đều là " + 8 * 4 + "."),

      exampleCard("Ví dụ 2: bộ nhớ 1024 × 8", {
        given: "Một chip nhớ ghi 1024 × 8. Cho biết số đường địa chỉ, số đường dữ liệu và tổng dung lượng.",
        steps: [
          ["Đọc ký hiệu: 1024 ô, mỗi ô 8 bit.", "Quy ước ghi dung lượng là “số ô × số bit mỗi ô”."],
          ["Số đường địa chỉ: 1024 = 2<sup>10</sup> ⇒ N = " + C_1024x8.lines + " (" + aRange(C_1024x8.lines) + ").", "Số ô = 2<sup>N</sup>, và 2<sup>10</sup> = 1024."],
          ["Số đường dữ liệu = bit mỗi ô = " + C_1024x8.width + ".", "Mỗi lần truy cập một ô lấy ra cả 8 bit cùng lúc, mỗi bit một dây."],
          ["Tổng bit = 1024 × 8 = " + fmt(C_1024x8.bits) + " bit. Đổi sang byte: " + fmt(C_1024x8.bits) + " ÷ 8 = " + fmt(C_1024x8.bytes) + " byte = 1 KB.", "1 byte = 8 bit; 1024 byte = 1K byte."],
        ],
        result: C_1024x8.lines + " đường địa chỉ, " + C_1024x8.width + " đường dữ liệu, " + fmt(C_1024x8.bits) + " bit = " + fmt(C_1024x8.bytes) + " byte = 1 KB.",
        check: "Kiểm lại ngược: 2<sup>" + C_1024x8.lines + "</sup> = 1024 ô, và 1024 ô × 1 byte mỗi ô = 1024 byte, khớp.",
      }),
      tryCard("Chip 2K × 8 có bao nhiêu đường địa chỉ và bao nhiêu bit?", "2K = 2 × 1024 = " + fmt(2048) + " = 2<sup>" + C_2Kx8.lines + "</sup> ⇒ " + C_2Kx8.lines + " đường (" + aRange(C_2Kx8.lines) + "); tổng " + fmt(C_2Kx8.bits) + " bit."),

      exampleCard("Ví dụ 3: từ số đường địa chỉ ra số ô", {
        given: "Một bộ xử lý có 15 đường địa chỉ, một bộ khác có 16 đường, một bộ thứ ba có 32 đường. Mỗi bộ truy cập được bao nhiêu ô?",
        steps: [
          ["15 đường: 2<sup>15</sup> = " + fmt(2 ** 15) + " ô = " + formatWords(2 ** 15) + ".", "Số ô = 2<sup>N</sup>. Đổi sang K: 15 = 10 + 5 ⇒ 2⁵ × K = 32K."],
          ["16 đường: 2<sup>16</sup> = " + fmt(2 ** 16) + " ô = " + formatWords(2 ** 16) + ".", "Thêm 1 đường thì số ô gấp đôi: 32K × 2 = 64K."],
          ["32 đường: 2<sup>32</sup> = " + fmt(2 ** 32) + " ô = " + formatWords(2 ** 32) + ".", "32 = 30 + 2 ⇒ 2² × G = 4G."],
        ],
        result: "15 đường: 32K ô; 16 đường: 64K ô; 32 đường: 4G ô.",
        check: "Mỗi bước tăng một đường là gấp đôi: " + fmt(2 ** 15) + " → " + fmt(2 ** 16) + " (gấp 2) khớp với công thức.",
      }),
      tryCard("Một chip có 20 đường địa chỉ truy cập được bao nhiêu ô (viết bằng M)?", "20 = 2 × 10 + 0 nên 2<sup>20</sup> = 1M = " + fmt(2 ** 20) + " ô."),

      exampleCard("Ví dụ 4: chip 32K × 8", {
        given: "Chip SRAM ghi 32K × 8. Tìm số đường địa chỉ, số đường dữ liệu và số bit, số byte.",
        steps: [
          ["Đổi 32K ra số: 32 × 1024 = " + fmt(32 * 1024) + ".", "K = 1024, không phải 1000."],
          ["Tìm N: " + fmt(32 * 1024) + " = 2<sup>15</sup> ⇒ N = " + C_32Kx8.lines + ", các đường " + aRange(C_32Kx8.lines) + ".", "Cũng có thể nhẩm: 32 = 2⁵ và K = 2<sup>10</sup>, nên 2⁵ × 2<sup>10</sup> = 2<sup>15</sup>."],
          ["Số đường dữ liệu: 8 (mỗi ô 8 bit).", "Bit mỗi ô quyết định số đường dữ liệu."],
          ["Tổng bit = " + fmt(32 * 1024) + " × 8 = " + fmt(C_32Kx8.bits) + " bit; tổng byte = " + fmt(C_32Kx8.bytes) + ".", "Chia số bit cho 8 để đổi sang byte."],
        ],
        result: C_32Kx8.lines + " đường địa chỉ, 8 đường dữ liệu, " + fmt(C_32Kx8.bits) + " bit = " + fmt(C_32Kx8.bytes) + " byte (32 KB).",
        check: "Vì mỗi ô đúng 1 byte, số byte phải bằng số ô: " + fmt(C_32Kx8.bytes) + " = " + fmt(32 * 1024),
      }),
      tryCard("Chip 4K × 4 có bao nhiêu đường địa chỉ và dữ liệu?", "4K = 4 × 1024 = " + fmt(4096) + " = 2<sup>" + C_4Kx4.lines + "</sup> ⇒ " + C_4Kx4.lines + " đường địa chỉ, 4 đường dữ liệu; tổng " + fmt(C_4Kx4.bits) + " bit."),

      exampleCard("Ví dụ 5: tìm một tế bào trong ma trận 8 × 8", {
        given: "Ma trận có 8 hàng × 8 cột tế bào (hàng và cột đánh số từ 0). (a) Nếu bộ nhớ tổ chức theo <strong>bit</strong> (64 × 1), địa chỉ của tế bào ở hàng 5, cột 2 là gì? (b) Nếu tổ chức theo <strong>byte</strong> (8 × 8, mỗi hàng là một ô), muốn lấy cả hàng 3 thì cần địa chỉ gì?",
        steps: [
          ["(a) Cần chỉ ra <em>một</em> tế bào trong 64: phải biết cả hàng lẫn cột. 8 hàng cần " + rowBits + " bit, 8 cột cần " + rowBits + " bit, tổng " + 2 * rowBits + " bit.", "64 ô ⇒ 6 đường địa chỉ (ví dụ 1); chia thành 3 bit chọn hàng và 3 bit chọn cột."],
          ["Hàng 5 = " + bin(5, rowBits) + "₂, cột 2 = " + bin(2, rowBits) + "₂. Ghép hàng trước, cột sau: " + bin(5, rowBits) + " " + bin(2, rowBits) + ".", "Mỗi tế bào có một cặp (hàng, cột) duy nhất nên có một địa chỉ 6 bit duy nhất."],
          ["(b) Mỗi hàng là một ô 8 bit, nên chỉ cần chọn hàng: hàng 3 = " + bin(3, rowBits) + "₂.", "8 ô ⇒ 3 đường địa chỉ; không cần số cột vì cả 8 tế bào của hàng cùng được truy cập."],
        ],
        result: "(a) Địa chỉ 6 bit " + bin(5, rowBits) + " " + bin(2, rowBits) + " (thập phân " + (5 * 8 + 2) + "). (b) Địa chỉ 3 bit " + bin(3, rowBits) + ", lấy ra cả 8 bit của hàng 3.",
        check: "Số tế bào được địa chỉ hóa: (a) 2⁶ = 64 tế bào, mỗi lần một tế bào; (b) 2³ = 8 hàng, mỗi lần 8 tế bào; 64 = 8 × 8 tế bào ở cả hai cách. Địa chỉ ở (a) là hàng × 8 + cột = 5 × 8 + 2 = " + (5 * 8 + 2) + " = " + bin(5 * 8 + 2, 6) + "₂, trùng với chuỗi vừa ghép.",
        mistake: "Nhầm “ma trận” (cách xếp tế bào về mặt vật lý) với “tổ chức” (cách gom tế bào thành ô). Cùng một ma trận 8 × 8 có thể là 64 × 1 hay 8 × 8 tùy cách đánh địa chỉ.",
      }),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Khi đối chiếu giáo trình: " }),
        el("span", { html: "giáo trình đánh số hàng và cột từ <strong>1</strong>; bài này đánh số từ <strong>0</strong> để khớp với địa chỉ nhị phân. Hàng 5, cột 2 ở đây là hàng thứ 6, cột thứ 3 theo cách đếm từ 1." }),
      ]),
      tryCard("Cùng ma trận 8 × 8 ở trên, địa chỉ 6 bit của tế bào ở hàng 2, cột 5 là gì?", bin(2, 3) + " " + bin(5, 3) + " (hàng " + bin(2, 3) + "₂, cột " + bin(5, 3) + "₂), thập phân " + (2 * 8 + 5) + "."),
      p("<strong>Tóm ý:</strong> số ô quyết định số đường địa chỉ; bit mỗi ô quyết định số đường dữ liệu; tổng bit = số ô × bit mỗi ô."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. Tổ chức lại 64 tế bào" }),
      p("<strong>Cách dùng:</strong> (1) chọn một cách tổ chức; (2) <em>đoán</em> số đường địa chỉ, nhập vào ô rồi bấm “Kiểm tra”; (3) bấm vào một ô nhớ (một khối cùng màu) để xem địa chỉ của nó. Chú ý: 64 tế bào không đổi, chỉ cách gom nhóm đổi."),
      reorganizeWidget(),
      p("<strong>Tóm ý:</strong> cùng 64 tế bào nhưng gom nhóm khác nhau thì số ô, số đường địa chỉ và số đường dữ liệu đều khác nhau."),

      el("h3", { text: "B. Máy tính dung lượng" }),
      p("<strong>Cách dùng:</strong> kéo thanh trượt để chọn số đường địa chỉ N, chọn số bit mỗi ô, và đọc số ô, tổng bit, tổng byte, dải địa chỉ. Hãy thử tự dự đoán số ô trong khung “Tự thử” trước khi nhìn bảng. Chuyển sang thẻ “Từ số ô nhớ” để làm ngược lại, ví dụ nhập 32K."),
      capacityCalc(),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thí nghiệm: " }),
        el("ul", { style: { lineHeight: "1.7", paddingLeft: "20px", margin: "4px 0 0" } }, [
          el("li", { html: "Tăng N thêm 1 đơn vị: số ô đổi thế nào? Còn tổng bit?" }),
          el("li", { html: "Giữ N = 10, đổi bit mỗi ô từ 8 sang 16: số ô có đổi không? Số đường địa chỉ có đổi không?" }),
          el("li", { html: "Chuyển sang “Từ số ô nhớ”, nhập 1000. Vì sao máy tính báo không hợp lệ?" }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> thanh trượt N chỉ thay đổi số ô; chọn bit mỗi ô chỉ thay đổi số đường dữ liệu và tổng bit."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("memory-cells-capacity", [
      {
        prompt: "Bộ nhớ có 1024 ô, mỗi ô 8 bit. Dung lượng bao nhiêu bit?",
        options: [{ label: "1024" }, { label: fmt(C_1024x8.bits) }, { label: "8" }, { label: fmt(4096) }],
        answer: 1,
        hint: "Nhân số ô với số bit mỗi ô.",
        explanation: "1024 × 8 = " + fmt(C_1024x8.bits) + " bit. Con số 1024 chỉ là số ô, chưa tính độ rộng mỗi ô.",
      },
      {
        prompt: "Bộ nhớ có 256 ô cần bao nhiêu đường địa chỉ?",
        options: [{ label: "256" }, { label: "16" }, { label: "8" }, { label: "4" }],
        answer: 2,
        hint: "Tìm N sao cho 2<sup>N</sup> = 256.",
        explanation: "2<sup>8</sup> = 256 nên N = " + addrLines(256) + ". Chọn 256 là nhầm số ô với số đường địa chỉ.",
      },
      {
        prompt: "Một từ 32 bit bằng bao nhiêu byte?",
        options: [{ label: "2" }, { label: "3" }, { label: "4" }, { label: "5" }],
        answer: 2,
        hint: "1 byte = 8 bit.",
        explanation: "32 ÷ 8 = " + 32 / 8 + " byte.",
      },
      {
        prompt: "Chip 4K × 4 có bao nhiêu đường địa chỉ và đường dữ liệu?",
        options: [
          { label: C_4Kx4.lines + " địa chỉ và 4 dữ liệu" },
          { label: "4 địa chỉ và " + C_4Kx4.lines + " dữ liệu" },
          { label: fmt(4096) + " địa chỉ và 4 dữ liệu" },
          { label: C_4Kx4.lines + " địa chỉ và 8 dữ liệu" },
        ],
        answer: 0,
        hint: "4K = 4 × 1024 = 2<sup>2</sup> × 2<sup>10</sup>.",
        explanation: "2<sup>" + C_4Kx4.lines + "</sup> = " + fmt(4096) + " ô nên cần " + C_4Kx4.lines + " đường địa chỉ; mỗi ô 4 bit nên có 4 đường dữ liệu. " + fmt(4096) + " là số ô, không phải số đường.",
      },
      {
        prompt: "Thêm 1 đường địa chỉ thì số ô thay đổi thế nào?",
        options: [{ label: "Tăng thêm 1" }, { label: "Gấp đôi" }, { label: "Gấp bốn" }, { label: "Không đổi" }],
        answer: 1,
        hint: "So sánh 2<sup>N</sup> với 2<sup>N+1</sup>.",
        explanation: "2<sup>N+1</sup> = 2 × 2<sup>N</sup>, nên số ô gấp đôi. Ví dụ 10 đường có " + fmt(2 ** 10) + " ô, 11 đường có " + fmt(2 ** 11) + " ô.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy tự làm trước, mở gợi ý khi cần, chỉ mở đáp án để kiểm tra. Có thể dùng máy tính dung lượng ở phần 5 để kiểm lại."),
      exercise(
        "Bài 1 (dễ): điền bảng",
        "Với mỗi chip, tìm số đường địa chỉ, số đường dữ liệu và tổng số bit: (a) 2K × 8; (b) 64K × 1; (c) 1M × 4.",
        ["Đổi K, M ra số ô trước, rồi tìm N bằng 2<sup>N</sup> = số ô.", "Số đường dữ liệu bằng số bit mỗi ô; tổng bit = số ô × bit mỗi ô."],
        tableHtml(
          ["Chip", "Số ô", "Đường địa chỉ", "Đường dữ liệu", "Tổng bit"],
          [C_2Kx8, C_64Kx1, C_1Mx4].map((c) => [c.wordsLabel + " × " + c.width, fmt(c.words), c.lines, c.width, fmt(c.bits)]),
        ),
      ),
      exercise(
        "Bài 2 (vừa): từ chân chip ra dung lượng",
        "Một chip có 13 đường địa chỉ và 8 đường dữ liệu. Ghi dung lượng dạng “K × bit” và tính số byte.",
        ["2<sup>13</sup> = ?", "2<sup>13</sup> = 2³ × 2<sup>10</sup> = 8 × 1024 = " + fmt(8192) + " = 8K."],
        "Số ô = 2<sup>13</sup> = " + fmt(8192) + " = " + C_8Kx8.wordsLabel + ", nên dung lượng là <strong>" + C_8Kx8.wordsLabel + " × 8</strong> = " + fmt(C_8Kx8.bits) + " bit = <strong>" + fmt(C_8Kx8.bytes) + " byte</strong> (mỗi ô đúng 1 byte).",
      ),
      exercise(
        "Bài 3 (vừa): so sánh hai chip",
        "Hai chip 16K × 4 và 8K × 8: chip nào chứa nhiều bit hơn? Mỗi chip cần bao nhiêu đường địa chỉ?",
        ["Tính tổng bit của từng chip trước.", "16K = 2<sup>14</sup>, 8K = 2<sup>13</sup>."],
        "16K × 4 = " + fmt(C_16Kx4.bits) + " bit; 8K × 8 = " + fmt(C_8Kx8.bits) + " bit: <strong>bằng nhau</strong>. Địa chỉ: 16K = 2<sup>14</sup> ⇒ <strong>" + C_16Kx4.lines + "</strong> đường; 8K = 2<sup>13</sup> ⇒ <strong>" + C_8Kx8.lines + "</strong> đường. Chip rộng hơn (8 bit) cần ít đường địa chỉ hơn nhưng nhiều đường dữ liệu hơn.",
      ),
      exercise(
        "Bài 4 (khó hơn): chip 64K × 8 trong hệ thống 20 đường địa chỉ",
        "Một hệ thống có 20 đường địa chỉ. (a) Nó có tối đa bao nhiêu ô? (b) Dùng chip 64K × 8, các đường địa chỉ của hệ thống nối vào chip như thế nào, và còn dư bao nhiêu đường?",
        ["Tính 2<sup>20</sup> rồi so với 64K = 2<sup>16</sup>.", "Chip chỉ cần số đường bằng log<sub>2</sub>(64K)."],
        "(a) 2<sup>20</sup> = 1M ô. (b) Chip 64K = 2<sup>16</sup> chỉ cần <strong>16</strong> đường, nên nối " + aRange(16) + " vào chip; còn <strong>" + (20 - 16) + "</strong> đường cao (A" + sub(16) + "…A" + sub(19) + ") chưa dùng cho chip này. Tỉ lệ 1M ÷ 64K = " + (2 ** 20) / (2 ** 16) + " chip như vậy mới phủ hết không gian địa chỉ (bài về mở rộng bộ nhớ sẽ dạy cách).",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): 64 × 1 và 8 × 8 có giống nhau không?",
        "Một bạn nói: “Chip 64 tế bào tổ chức 64 × 1 và 8 × 8 giống hệt nhau vì cùng 64 bit.” Bạn có đồng ý không? Hãy giải thích bằng lời của bạn.",
        ["So sánh số ô của hai cách tổ chức.", "Số ô quyết định số đường địa chỉ; số bit mỗi ô quyết định số đường dữ liệu."],
        "<strong>Không hoàn toàn đồng ý.</strong> Hai chip cùng dung lượng (64 bit) nhưng cách dùng khác nhau. Chip 64 × 1 cần " + ORG[2].lines + " đường địa chỉ, 1 đường dữ liệu và mỗi lần chỉ đọc được 1 bit. Chip 8 × 8 cần " + ORG[0].lines + " đường địa chỉ, 8 đường dữ liệu và mỗi lần đọc cả một byte. Vì vậy chúng nối vào mạch bên ngoài rất khác nhau.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>Tế bào nhớ</strong> giữ 1 bit; <strong>ô nhớ</strong> là nhóm bit có chung một địa chỉ và được đọc/ghi cùng lúc.",
        "<strong>Dung lượng = số ô × số bit mỗi ô</strong>; số bit mỗi ô quyết định số đường dữ liệu.",
        "<strong>Số ô = 2<sup>N</sup></strong> với N là số đường địa chỉ; địa chỉ chạy từ 0 đến 2<sup>N</sup> − 1, A" + sub(0) + " là bit thấp nhất. Thêm một đường địa chỉ thì số ô gấp đôi.",
        "Trong bộ nhớ <strong>1K = 1024</strong>, 1M = 2<sup>20</sup>, 1G = 2<sup>30</sup>; đừng nhầm bit với byte.",
        "Bài kế tiếp (bài 81): đã có địa chỉ rồi, bộ nhớ <strong>đọc và ghi</strong> dữ liệu như thế nào, và RAM khác ROM ra sao?",
      ]),
    ),
  );
}

// ============================================================================
// Widget A: reorganize 64 cells into 8x8, 16x4 or 64x1
// ============================================================================
function reorganizeWidget() {
  const state = { li: 0, sel: null, guess: "", result: null };
  const palette = [COLORS.mint, COLORS.peach, COLORS.sky, COLORS.lavender, COLORS.butter, COLORS.rose];
  const palDeep = [COLORS.mintDeep, COLORS.peachDeep, COLORS.skyDeep, COLORS.lavenderDeep, COLORS.butterDeep, COLORS.roseDeep];
  const card = el("div", { class: "card" });
  const body = el("div", {});
  card.appendChild(body);

  function btn(text, onClick, active) {
    return el("button", {
      type: "button",
      class: "btn",
      onClick,
      text,
      style: {
        margin: "2px",
        padding: "6px 12px",
        borderRadius: "8px",
        border: `1.5px solid ${active ? COLORS.mintDeep : COLORS.borderStrong}`,
        background: active ? COLORS.mint : COLORS.surface,
        color: COLORS.text,
        fontWeight: "600",
        cursor: "pointer",
      },
    });
  }

  function infoRow(label, value) {
    return el("tr", {}, [
      el("td", { style: { padding: "3px 10px 3px 0", color: COLORS.text2 }, html: label }),
      el("td", { style: { padding: "3px 0", fontWeight: "700", fontFamily: "monospace" }, html: value }),
    ]);
  }

  function render() {
    clear(body);
    const c = ORG[state.li];

    body.appendChild(el("div", { style: { textAlign: "center", marginBottom: "6px" } },
      ORG.map((o, i) => btn(o.words + " × " + o.width, () => {
        state.li = i; state.sel = null; state.guess = ""; state.result = null; render();
      }, i === state.li)),
    ));

    // Grid of words: each word is a box of `width` cells, colored per word.
    const grid = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", justifyContent: "center", margin: "8px 0" } });
    for (let a = 0; a < c.words; a++) {
      const k = a % palette.length;
      const isSel = state.sel === a;
      const cells = Array.from({ length: c.width }, () =>
        el("span", { style: { display: "inline-block", width: "16px", height: "16px", margin: "1px", borderRadius: "4px", background: "#fff", border: `1.5px solid ${palDeep[k]}` } }));
      grid.appendChild(el("button", {
        type: "button",
        title: `Ô nhớ số ${a}`,
        onClick: () => { state.sel = a; render(); },
        style: {
          display: "inline-flex", flexDirection: "column", alignItems: "center", cursor: "pointer",
          padding: "3px 4px", borderRadius: "8px", background: palette[k],
          border: `${isSel ? 3 : 1.5}px solid ${isSel ? COLORS.text : palDeep[k]}`,
        },
      }, [
        el("span", { style: { fontSize: "10px", color: COLORS.text2, fontFamily: "monospace" }, text: String(a) }),
        el("span", { style: { display: "inline-flex", flexWrap: "nowrap" } }, cells),
      ]));
    }
    body.appendChild(el("div", { style: { overflowX: "auto", maxWidth: "100%" } }, [grid]));
    body.appendChild(el("div", { class: "small text-2", style: { textAlign: "center" }, text: "Mỗi khối cùng màu là một ô nhớ; số nhỏ phía trên là số thứ tự ô (thập phân). Ô vuông nhỏ là tế bào nhớ." }));

    // Info table (address lines hidden until the student guesses)
    const revealed = state.result === "ok" || state.result === "shown";
    body.appendChild(el("table", { style: { borderCollapse: "collapse", margin: "10px auto 0" } }, [
      infoRow("Số tế bào", String(64)),
      infoRow("Số ô nhớ", String(c.words)),
      infoRow("Bit mỗi ô (số đường dữ liệu)", String(c.width)),
      infoRow("Số đường địa chỉ N", revealed ? `${c.lines} (${aRange(c.lines)})` : "?"),
      infoRow("Tổng bit = số ô × bit mỗi ô", `${c.words} × ${c.width} = ${c.bits}`),
    ]));

    // Guess row
    const inp = el("input", { type: "number", min: "1", max: "8", value: state.guess, placeholder: "N = ?", style: { width: "70px", padding: "4px 6px", fontSize: "16px" } });
    inp.addEventListener("input", () => { state.guess = inp.value; });
    const guessRow = el("div", { class: "small", style: { textAlign: "center", marginTop: "8px" } }, [
      "Đoán số đường địa chỉ N: ", inp,
      btn("Kiểm tra", () => {
        if (state.guess === "") return;
        state.result = Number(state.guess) === c.lines ? "ok" : "wrong";
        render();
      }, false),
      btn("Hiện đáp án", () => { state.result = "shown"; render(); }, false),
    ]);
    body.appendChild(guessRow);
    if (state.result === "ok") body.appendChild(note(`Đúng! ${c.words} = 2<sup>${c.lines}</sup> nên cần ${c.lines} đường địa chỉ.`, "ok"));
    else if (state.result === "wrong") body.appendChild(note(`Chưa đúng. Hãy tìm N sao cho 2<sup>N</sup> = ${c.words} (số ô, không phải số bit).`, "bad"));
    else if (state.result === "shown") body.appendChild(note(`Đáp án: ${c.words} = 2<sup>${c.lines}</sup> ⇒ N = ${c.lines}.`, "info"));

    // Selected word address
    if (state.sel != null) {
      body.appendChild(note(
        `Ô số <b>${state.sel}</b> có địa chỉ <b>${bin(state.sel, c.lines)}₂</b> (${c.lines} bit, 0x${hex(state.sel, Math.max(1, Math.ceil(c.lines / 4)))}). Một lần truy cập ô này lấy ra ${c.width} bit cùng lúc.`,
        "info",
      ));
    } else {
      body.appendChild(note("Bấm vào một ô nhớ để xem địa chỉ của nó.", "info"));
    }
  }

  function note(html, kind) {
    const map = { info: [COLORS.surface2, COLORS.border], ok: [COLORS.successBg, COLORS.success], bad: [COLORS.errorBg, COLORS.error] }[kind];
    return el("div", { class: "small", style: { background: map[0], border: `1.5px solid ${map[1]}`, borderRadius: "8px", padding: "8px 10px", marginTop: "8px" }, html });
  }

  render();
  return card;
}

// HTML string of a small table (used inside exercise answers).
function tableHtml(head, rows) {
  const th = head.map((h) => `<th style="padding:3px 8px;border:1px solid ${COLORS.border}">${h}</th>`).join("");
  const body = rows.map((r) => "<tr>" + r.map((c) => `<td style="padding:3px 8px;border:1px solid ${COLORS.border};text-align:center">${c}</td>`).join("") + "</tr>").join("");
  return `<div style="overflow-x:auto"><table style="border-collapse:collapse"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
}

// ============================================================================
// Static pieces
// ============================================================================

// A short worked example placed straight after a theory block (title, work, check).
function exampleLine(title, work, check) {
  return el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { html: title }),
    el("div", { style: { marginTop: "4px" }, html: "<strong>Cách làm:</strong> " + work }),
    el("div", { class: "small text-2", style: { marginTop: "4px" }, html: check }),
  ]);
}

// Full step-by-step example card with a collapsible result/check.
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
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) =>
        el("td", { style: { textAlign: "center" }, html: String(c) }),
      )))),
    ]),
  ]);
}
