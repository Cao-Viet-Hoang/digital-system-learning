// Lesson 68 (C9-L3): Thanh ghi dịch SIPO — vào nối tiếp, ra song song.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { simulate, shiftRegisterWidget } from "../utils/shift-register.js";

export default {
  id: "sipo-shift-register",
  order: 68,
  title: "Thanh ghi dịch SIPO",
  subtitle: "Nhận từng bit trên một dây, xuất cả nhóm bit cùng lúc",
  objective:
    "Vẽ thanh ghi SIPO 4 bit; xác định khi nào ngõ ra song song là dữ liệu hợp lệ; đọc đúng giá trị số khi bên gửi phát LSB trước hoặc MSB trước; dùng SIPO để chuyển dữ liệu nối tiếp thành song song ở phía thu.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Giải thích <strong>SIPO</strong> khác SISO ở điểm nào và <strong>vẽ</strong> được ký hiệu khối SRG4 với các chân D, CK, Q₀…Q₃." }),
        el("li", { html: "Xác định <strong>khi nào</strong> ngõ ra song song là dữ liệu hợp lệ (sau đủ n xung)." }),
        el("li", { html: "<strong>Đọc đúng số</strong> từ Q₀…Q₃ khi bên gửi phát LSB trước hoặc MSB trước." }),
        el("li", { html: "Giải thích vì sao hệ thống thật cần một <strong>bộ đếm xung</strong> để báo “dữ liệu sẵn sàng”." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại thanh ghi SISO ở bài trước: Q₀ nhận bit từ ngõ vào nối tiếp, mỗi tầng sau nhận bit cũ của tầng đứng trước, tất cả đổi cùng lúc ở cạnh lên của CK. Bạn sẽ thấy SIPO gần như không có gì mới về cấu trúc, nhưng cách <em>đọc</em> kết quả thì cần cẩn thận.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề: một dây vào, bốn dây ra",
      p(
        "Một cảm biến muốn báo cho vi điều khiển con số <strong>1011₂</strong> (bằng 11 trong hệ thập phân). Nhưng giữa hai thiết bị chỉ có <strong>một dây dữ liệu</strong>, nên cảm biến phải gửi <em>từng bit một</em>, mỗi bit ứng với một xung CK. Còn vi điều khiển lại muốn <strong>nhìn cả 4 bit cùng lúc</strong> trên 4 chân vào của nó.",
      ),
      p("Hãy nghĩ đến lúc bạn nghe ai đó đọc số điện thoại qua điện thoại: họ đọc từng chữ số, còn bạn ghi từng chữ số vào các ô trống trên giấy. Khi đọc xong, cả dãy số nằm trên tờ giấy và bạn có thể nhìn tất cả cùng lúc. Thanh ghi dịch đóng vai <strong>tờ giấy có 4 ô</strong> đó."),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", { html: "trên giấy, chữ số đã ghi thì nằm yên. Trong thanh ghi dịch, mỗi xung CK làm <em>mọi bit trượt sang một ô</em>, nên bit ghi trước bị đẩy dần về cuối. Vì vậy ta phải biết <strong>lúc nào</strong> dừng lại để đọc." }),
      ]),
      el("div", { class: "card card-soft-butter", style: { padding: "12px" } }, [
        el("strong", { text: "Hãy đoán trước: " }),
        el("span", { html: "nếu thanh ghi 4 ô đang trống (0000) và dây gửi lần lượt 1, 1, 0, 1, thì sau xung thứ 4 bốn ô chứa gì? Và nếu bạn đọc <em>giữa chừng</em>, sau xung thứ 2, bạn thấy gì? Giữ lại dự đoán, ta sẽ kiểm tra ở các phần sau." }),
      ]),
      p("<strong>Tóm ý:</strong> SIPO (Serial In – Parallel Out) biến dữ liệu đến <em>lần lượt</em> thành dữ liệu có sẵn <em>cùng lúc</em>."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Cấu trúc: SISO cộng thêm các ngõ ra" }),
      p(
        "<strong>SIPO</strong> (Serial In – Parallel Out: vào nối tiếp, ra song song) có <em>đúng cấu trúc</em> của thanh ghi SISO 4 bit: 4 flip-flop D dùng chung CK, D₀ = ngõ vào nối tiếp, D₁ = Q₀, D₂ = Q₁, D₃ = Q₂. Điểm khác duy nhất: ta <strong>đưa cả Q₀, Q₁, Q₂, Q₃ ra ngoài</strong>. Các ngõ này gọi là <strong>ngõ ra song song</strong> (parallel outputs): nhiều dây, mỗi dây một bit, cùng có mặt một lúc.",
      ),
      el("div", { class: "row", style: { gap: "16px", alignItems: "center", flexWrap: "wrap" } }, [
        srgSymbol(4),
        el("div", { class: "small", style: { flex: "1 1 220px", lineHeight: "1.7" } }, [
          el("div", { html: "<strong>D</strong>: ngõ vào nối tiếp (một dây, nhận từng bit)." }),
          el("div", { html: "<strong>CK</strong>: xung clock; tam giác nhỏ nghĩa là tác động theo cạnh." }),
          el("div", { html: "<strong>Q₀…Q₃</strong>: bốn ngõ ra song song. SRG4 = thanh ghi dịch (shift register) 4 bit." }),
        ]),
      ]),
      exampleCard("Ví dụ minh họa 1: đọc 4 ngõ ra song song", {
        given: "Thanh ghi SRG4 đang ở trạng thái Q₀Q₁Q₂Q₃ = 1011. Bốn dây ra mang mức logic nào? Nối 4 đèn LED, đèn nào sáng?",
        steps: [
          ["Đọc từng chân theo nhãn: Q₀ = 1, Q₁ = 0, Q₂ = 1, Q₃ = 1.", "Nhãn Q₀…Q₃ là <em>số thứ tự flip-flop</em>; ta luôn viết theo thứ tự Q₀ đến Q₃ (trái sang phải trên sơ đồ)."],
          ["Mức 1 làm đèn sáng, mức 0 làm đèn tắt: đèn Q₀, Q₂, Q₃ sáng; đèn Q₁ tắt.", "Mỗi ngõ ra song song là một dây riêng, nên cả 4 mức có mặt <em>cùng lúc</em>, không cần chờ thêm xung nào."],
        ],
        result: "Q₀Q₁Q₂Q₃ = 1011; ba đèn sáng (Q₀, Q₂, Q₃), một đèn tắt (Q₁).",
        check: "Đếm lại: chuỗi 1011 có ba chữ số 1 và một chữ số 0, khớp ba đèn sáng một đèn tắt.",
        mistake: "Đừng đọc Q theo thứ tự ngược mà không ghi nhãn: “1011” đọc từ Q₃ về Q₀ lại là 1101. Hãy luôn viết kèm “Q₀Q₁Q₂Q₃ =”.",
      }),

      el("h3", { text: "Quy tắc 1: chỉ đọc khi đã nhận đủ n bit" }),
      p(
        "Mỗi xung CK đẩy mọi bit sang phải một ô. Sau <strong>k xung</strong>, thanh ghi chứa k bit đã nhận, còn lại là các số 0 ban đầu. Chỉ sau <strong>đúng n xung</strong> (n = số flip-flop) thì n ô mới chứa n bit <em>của cùng một từ dữ liệu</em>. Trước đó, Q₀…Q₃ là <strong>trạng thái trung gian</strong> (đang dịch dở), không có nghĩa.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Quy tắc 1: " }),
        el("span", { html: "SIPO n bit: ngõ ra song song chỉ <strong>hợp lệ sau đúng n xung</strong> kể từ khi bắt đầu nhận (xuất phát từ thanh ghi đã xóa). Ví dụ minh họa quy tắc này ở phần “Ví dụ từng bước” bên dưới." }),
      ]),

      el("h3", { text: "Quy tắc 2: gửi LSB trước hay MSB trước thì đọc khác nhau" }),
      p(
        "Một số 4 bit có <strong>MSB</strong> (most significant bit: bit có trọng số lớn nhất, bên trái) và <strong>LSB</strong> (least significant bit: bit có trọng số nhỏ nhất, bên phải). Bên gửi có thể phát <strong>LSB trước</strong> hoặc <strong>MSB trước</strong>; hai bên phải thỏa thuận trước. Bit nào vào trước thì đi xa nhất, nằm ở Q₃ khi nhận xong; bit vào sau cùng nằm ở Q₀.",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "Gửi LSB trước" }),
          el("div", { class: "small", html: "Bit đi xa nhất (Q₃) là <strong>LSB</strong>; bit vào sau cùng (Q₀) là <strong>MSB</strong>. Đọc <span class='mono'>Q₀Q₁Q₂Q₃</span> từ trái sang phải được đúng số đã gửi." }),
        ]),
        el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
          el("strong", { text: "Gửi MSB trước" }),
          el("div", { class: "small", html: "Bit đi xa nhất (Q₃) là <strong>MSB</strong>; bit vào sau cùng (Q₀) là <strong>LSB</strong>. Phải đọc ngược <span class='mono'>Q₃Q₂Q₁Q₀</span> mới được đúng số." }),
        ]),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "quên hỏi bên gửi phát LSB hay MSB trước, rồi đọc ngược số. Mạch dịch không “biết” bit nào là MSB; chính <em>quy ước giữa hai bên</em> quyết định cách đọc." }),
      ]),
      p("<strong>Tóm ý:</strong> SIPO = SISO + ngõ ra của mọi tầng; chỉ đọc sau n xung; thứ tự đọc phụ thuộc bên gửi phát LSB hay MSB trước."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      el("h3", { text: "Ví dụ 2: nhận 1011₂ gửi LSB trước" }),
      p("Cảm biến muốn gửi số <strong>1011₂ = 11</strong>. Viết các bit từ MSB đến LSB: <span class='mono'>1 0 1 1</span>. Gửi <strong>LSB trước</strong> nghĩa là phát từ phải sang trái, nên bit trên dây lần lượt là <strong>1, 1, 0, 1</strong> (bit thứ nhất = LSB = 1; bit thứ tư = MSB = 1). Thanh ghi ban đầu 0000. Ta cho một xung CK ứng với mỗi bit và quy ước “sau CK k” là trạng thái ngay sau cạnh lên thứ k."),
      sipoTable([1, 1, 0, 1], 4, {
        validAt: 4,
        notes: { 1: "bit thứ 1 vào Q₀", 2: "nếu đọc ở đây: 1100 = 12 (sai)", 4: "đủ 4 bit: đọc Q₀Q₁Q₂Q₃" },
      }),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>CK1:</strong> Q₀ ← bit trên dây = 1; Q₁ ← Q₀ cũ = 0; Q₂ ← Q₁ cũ = 0; Q₃ ← Q₂ cũ = 0 ⇒ 1000. <span class='small text-3'>Vì sao: mỗi tầng lấy giá trị <em>cũ</em> của tầng trước, nên mọi bit trượt đúng một ô.</span>" }),
        el("li", { html: "<strong>CK2:</strong> Q₀ ← 1; Q₁ ← Q₀ cũ = 1; Q₂ ← 0; Q₃ ← 0 ⇒ 1100." }),
        el("li", { html: "<strong>CK3:</strong> Q₀ ← 0; Q₁ ← Q₀ cũ = 1; Q₂ ← Q₁ cũ = 1; Q₃ ← Q₂ cũ = 0 ⇒ 0110." }),
        el("li", { html: "<strong>CK4:</strong> Q₀ ← 1; Q₁ ← Q₀ cũ = 0; Q₂ ← Q₁ cũ = 1; Q₃ ← Q₂ cũ = 1 ⇒ <strong>1011</strong>. <span class='small text-3'>Đây là xung thứ n = 4, nên 4 ô đã chứa đủ bit của cùng một số: dữ liệu hợp lệ.</span>" }),
        el("li", { html: "<strong>Đọc kết quả:</strong> bên gửi phát LSB trước nên Q₀ là MSB. Đọc Q₀Q₁Q₂Q₃ từ trái sang phải: 1011₂ = 1·8 + 0·4 + 1·2 + 1·1 = 11." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Kiểm tra: " }),
        el("span", { html: "11 là số đã gửi nên khớp. Ngược lại, nếu đọc ngay sau CK2 ta thấy 1100 = 12: con số này chưa phải dữ liệu gì cả, chỉ là hai bit đầu đang trượt qua. Đó là lý do phải chờ đủ 4 xung." }),
      ]),
      tryBox(
        "cùng mạch, nhận số 0110₂ gửi LSB trước (bit trên dây lần lượt 0, 1, 1, 0). Sau CK4, Q₀Q₁Q₂Q₃ = ?",
        "Từ 0000: CK1 → 0000; CK2 → 1000; CK3 → 1100; CK4 → <strong>0110</strong>. Q₀ là MSB nên đọc 0110₂ = 6, đúng số đã gửi. (Số này đối xứng nên trông giống chuỗi bit trên dây; hãy thử ví dụ không đối xứng ở bên dưới.)",
      ),

      el("h3", { text: "Ví dụ 3: nhận 1100₂ gửi MSB trước" }),
      p("Lần này bên gửi phát <strong>MSB trước</strong>: số <span class='mono'>1100₂</span> = 12 được phát theo thứ tự bit từ trái sang phải, tức trên dây là <strong>1, 1, 0, 0</strong>. Mạch thu vẫn là SRG4, ban đầu 0000."),
      sipoTable([1, 1, 0, 0], 4, {
        validAt: 4,
        notes: { 4: "đủ 4 bit: bit đầu (MSB) nằm ở Q₃" },
      }),
      el("ol", { style: { lineHeight: "1.8", paddingLeft: "20px" } }, [
        el("li", { html: "<strong>Dịch 4 xung:</strong> 0000 → 1000 → 1100 → 0110 → <strong>0011</strong>. <span class='small text-3'>Vì sao: bit đầu tiên (MSB = 1) vào Q₀ ở CK1 rồi bị đẩy sang Q₁, Q₂, Q₃ ở ba xung sau.</span>" }),
        el("li", { html: "<strong>Xác định MSB:</strong> bit vào trước đi xa nhất, nên MSB ở <strong>Q₃</strong>, LSB ở <strong>Q₀</strong>." }),
        el("li", { html: "<strong>Đọc ngược:</strong> Q₃Q₂Q₁Q₀ = 1100₂ = 1·8 + 1·4 + 0 + 0 = 12." }),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Kiểm tra: " }),
        el("span", { html: "12 là số đã gửi nên khớp. Nếu đọc nhầm theo kiểu LSB trước (Q₀Q₁Q₂Q₃ = 0011) ta được 3, sai hoàn toàn. Cùng một chuỗi 0011 trong thanh ghi, cách đọc khác nhau cho kết quả khác nhau." }),
      ]),
      tryBox(
        "gửi số 0101₂ (= 5) theo <strong>MSB trước</strong>. Bit trên dây là gì, sau CK4 thanh ghi chứa gì, và đọc ra sao để được 5?",
        "Bit trên dây (MSB trước): 0, 1, 0, 1. Dịch: 0000 → 0000 → 1000 → 0100 → <strong>1010</strong>. MSB nằm ở Q₃ nên đọc ngược Q₃Q₂Q₁Q₀ = 0101₂ = 5.",
      ),
      p("<strong>Tóm ý:</strong> cùng một thanh ghi, cùng một cách dịch; chỉ có <em>cách đọc</em> thay đổi theo thứ tự bên gửi."),
    ),
  );

  // ===== 5. Biết lúc nào để đọc: bộ đếm xung =====
  container.appendChild(
    section(
      "Biết lúc nào để đọc: bộ đếm xung báo “sẵn sàng”",
      p(
        "Trong ví dụ trên, ta tự đếm 4 xung. Mạch thật thì không có ai đếm hộ, và dữ liệu thường đến <em>liên tục</em>: hết từ này đến từ khác, không có khoảng nghỉ. Thanh ghi vẫn dịch ở mọi xung, nên ngõ ra song song thay đổi ở mọi xung. Cần một thứ <strong>đếm số xung</strong> để cho vi điều khiển biết “bây giờ là xung thứ 4, hãy đọc ngay”.",
      ),
      p("Thứ đó là một <strong>mạch đếm mod n</strong> (mạch đếm có n trạng thái, đã học ở bài 54): ở đây là mạch đếm mod 4, đếm 0, 1, 2, 3 rồi quay về 0. Mỗi lần nó quay về 0 nghĩa là vừa đủ 4 xung, nó phát tín hiệu <strong>“dữ liệu sẵn sàng”</strong>. Vi điều khiển chỉ lấy mẫu Q₀…Q₃ đúng lúc tín hiệu này bật."),
      el("div", { class: "card", style: { padding: "12px", overflowX: "auto" } }, [
        flowRow(["Dây dữ liệu (nối tiếp)", "SRG4 (SIPO)", "Q₀Q₁Q₂Q₃ (song song)", "Vi điều khiển"]),
        flowRow(["CK (cấp cho cả hai khối)", "Đếm mod 4", "“sẵn sàng” = 1 mỗi 4 xung", "cho phép vi điều khiển đọc"], true),
      ]),
      exampleCard("Ví dụ minh họa 4: hai từ liên tiếp trên cùng một dây", {
        given: "Dây gửi liên tục 8 bit theo thứ tự thời gian: 0, 1, 0, 1, 1, 1, 0, 0 (mỗi từ 4 bit, gửi LSB trước). Thanh ghi ban đầu 0000, bộ đếm mod 4 ban đầu bằng 0. Tìm các giá trị đọc được khi “sẵn sàng” = 1, và giá trị nếu đọc nhầm ở CK6.",
        steps: [
          ["Dịch 8 xung bằng quy tắc “bit mới vào Q₀, các bit cũ sang phải một ô”: 0000 → 0000 → 1000 → 0100 → 1010 → 1101 → 1110 → 0111 → 0011.", "Mỗi xung chỉ dịch đúng một ô; nhờ vậy ta suy ra trạng thái xung sau chỉ từ trạng thái xung trước và bit mới."],
          ["Bộ đếm mod 4 sau CK1…CK8 là 1, 2, 3, 0, 1, 2, 3, 0. Nó về 0 ở CK4 và CK8 ⇒ “sẵn sàng” = 1 tại hai thời điểm đó.", "Mạch đếm mod 4 chỉ quay về 0 sau mỗi 4 xung, đúng độ dài một từ."],
          ["Tại CK4: Q₀Q₁Q₂Q₃ = 1010. LSB trước nên Q₀ = MSB: đọc 1010₂ = 10.", "Bốn bit đầu (0, 1, 0, 1) là một từ trọn vẹn; từ đó nằm đúng trong 4 ô."],
          ["Tại CK8: Q₀Q₁Q₂Q₃ = 0011 = 3.", "Các bit của từ thứ nhất đã bị đẩy ra khỏi thanh ghi; 4 ô giờ chứa bốn bit sau (1, 1, 0, 0), tức từ thứ hai."],
          ["Nếu đọc nhầm ở CK6: Q₀Q₁Q₂Q₃ = 1110 = 14.", "Lúc này 4 ô gồm 2 bit cuối của từ thứ nhất và 2 bit đầu của từ thứ hai: trộn hai từ, không có nghĩa."],
        ],
        result: "Từ thứ nhất = 10 (đọc ở CK4), từ thứ hai = 3 (đọc ở CK8); đọc ở CK6 sẽ được 14, sai.",
        check: "Kiểm tra bằng cách xếp lại bit: từ 1 gửi 0, 1, 0, 1 (LSB trước) ⇒ MSB…LSB = 1010₂ = 10 ✔. Từ 2 gửi 1, 1, 0, 0 ⇒ 0011₂ = 3 ✔.",
        mistake: "Đọc thanh ghi ở mọi xung và coi mỗi giá trị là một dữ liệu. Chỉ những xung mà bộ đếm báo “sẵn sàng” mới cho giá trị hợp lệ.",
      }),
      sipoTable([0, 1, 0, 1, 1, 1, 0, 0], 4, {
        validAt: 4,
        showCount: true,
        notes: { 4: "từ 1 = 1010₂ = 10", 6: "trộn hai từ: 1110 (14)", 8: "từ 2 = 0011₂ = 3" },
      }),
      tryBox(
        "nếu dây gửi tiếp 4 bit nữa: 1, 0, 1, 1 (LSB trước) thì ở CK12 đọc được số nào?",
        "Bốn bit cuối là 1, 0, 1, 1 nên CK12 cho Q₀Q₁Q₂Q₃ = <strong>1101</strong> (như ví dụ SISO: bit sau cùng ở Q₀). LSB trước nên đọc 1101₂ = <strong>13</strong>. Kiểm tra: gửi LSB trước các bit 1, 0, 1, 1 chính là số 1101₂.",
      ),
      p("<strong>Tóm ý:</strong> thanh ghi SIPO dịch ở <em>mọi</em> xung, vì vậy ngõ ra song song chỉ có ý nghĩa ở những xung mà bộ đếm báo đủ n bit."),
    ),
  );

  // ===== 6. Minh họa tương tác =====
  const sipoCard = shiftRegisterWidget({ n: 4, mode: "sipo", predict: true });
  const readyBanner = el("div", { class: "alert", style: { margin: "0 0 10px", fontWeight: "600", textAlign: "center" } });
  const updateBanner = () => {
    const k = sipoCard.getState().count;
    const ready = k > 0 && k % 4 === 0;
    readyBanner.style.background = ready ? COLORS.successBg : COLORS.surface2;
    readyBanner.style.border = `2px solid ${ready ? COLORS.success : COLORS.border}`;
    readyBanner.textContent = ready
      ? `Đã nhận ${k} bit (đủ ${k / 4} từ 4 bit): Dữ liệu sẵn sàng, đọc Q₀Q₁Q₂Q₃ bây giờ.`
      : k === 0
        ? "Chưa có xung nào: chưa có dữ liệu."
        : `Đã nhận ${k} bit, còn ${4 - (k % 4)} xung nữa mới đủ 4 bit: Chưa hợp lệ.`;
  };
  new MutationObserver(updateBanner).observe(sipoCard, { childList: true, subtree: true });
  updateBanner();

  container.appendChild(
    section(
      "Thử tự tay: thanh ghi SIPO 4 bit",
      p("Hãy làm theo thứ tự sau để tự khám phá:"),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Gõ chuỗi <span class='mono'>1101</span> vào ô “Gửi tự động chuỗi” (đây là chuỗi bit trên dây, bit đầu tiên ở bên trái)." }),
        el("li", { html: "<strong>Trước mỗi lần bấm “Xung CK ↑”</strong>, bấm vào các nút Q₀=?…Q₃=? để dự đoán trạng thái kế. Máy sẽ báo đúng hay sai từng bit." }),
        el("li", { html: "Quan sát dải thông báo bên trên: chỉ khi đủ 4 xung khung mới chuyển xanh “Dữ liệu sẵn sàng”. Giá trị thập phân (đọc Q₀ là bit cao nhất) chỉ có nghĩa lúc đó." }),
        el("li", { html: "Bấm thêm 4 xung với chuỗi khác (xóa ô rồi gõ ví dụ <span class='mono'>0011</span>) để thấy từ cũ bị đẩy ra và từ mới thế chỗ." }),
      ]),
      readyBanner,
      sipoCard,
      p("<span class='small text-2'>Chú ý giản đồ thời gian bên dưới: mỗi Q là Q ở tầng trước nhưng trễ đúng một chu kỳ CK. Hàng Q₃ chính là ngõ ra nối tiếp của thanh ghi SISO ở bài trước.</span>"),

      el("h3", { text: "Trò chơi: đọc đúng số" }),
      p("Máy cho bạn chuỗi bit trên dây và cho biết bên gửi phát LSB hay MSB trước. Hãy tính số được gửi, rồi kiểm tra bằng widget ở trên."),
      readGame(),
      p("<strong>Tóm ý:</strong> bấm đủ 4 xung ⇒ khung xanh ⇒ đọc song song; giữa chừng thì không đọc."),
    ),
  );

  // ===== 7. Quiz =====
  container.appendChild(
    quizSection("sipo-shift-register", [
      {
        prompt: "SIPO khác SISO ở điểm nào?",
        options: [
          { label: "Dùng flip-flop JK thay vì flip-flop D" },
          { label: "Đưa ra ngoài ngõ ra của mọi tầng" },
          { label: "Không cần xung CK" },
          { label: "Dịch sang trái thay vì sang phải" },
        ],
        answer: 1,
        hint: "So sánh phần cấu trúc dịch của hai loại thanh ghi.",
        explanation: "Cấu trúc dịch giống hệt nhau (D₀ = ngõ vào nối tiếp, Dᵢ = Qᵢ₋₁); SIPO chỉ thêm các ngõ ra song song Q₀…Q₃.",
      },
      {
        prompt: "SIPO 4 bit, ban đầu 0000, nhận lần lượt 0, 0, 1, 1. Sau CK4, Q₀Q₁Q₂Q₃ = ?",
        options: [{ label: "0011" }, { label: "1100" }, { label: "0110" }, { label: "1001" }],
        answer: 1,
        hint: "Bit vào sau cùng nằm ở Q₀, bit vào đầu tiên đi xa nhất đến Q₃.",
        explanation: "Bit thứ 4 (1) ở Q₀, bit thứ 3 (1) ở Q₁, bit thứ 2 (0) ở Q₂, bit thứ 1 (0) ở Q₃. Dịch từng bước: 0000 → 0000 → 1000 → 1100.",
      },
      {
        prompt: "SIPO 8 bit cần ít nhất bao nhiêu xung để có một byte hợp lệ (từ trạng thái đã xóa)?",
        options: [{ label: "1" }, { label: "4" }, { label: "8" }, { label: "16" }],
        answer: 2,
        hint: "Mỗi xung nhận đúng một bit; cần đủ bit cho mọi tầng.",
        explanation: "Cần n xung để n tầng chứa n bit của cùng một từ, nên 8 bit cần 8 xung.",
      },
      {
        prompt: "Thanh ghi SIPO có:",
        options: [
          { label: "Một ngõ vào dữ liệu và nhiều ngõ ra" },
          { label: "Một ngõ vào và một ngõ ra" },
          { label: "Nhiều ngõ vào và nhiều ngõ ra" },
          { label: "Nhiều ngõ vào và một ngõ ra" },
        ],
        answer: 0,
        hint: "Vào nối tiếp = một dây; ra song song = nhiều dây.",
        explanation: "Vào nối tiếp nghĩa là chỉ có một dây dữ liệu vào; ra song song nghĩa là cả n bit Q₀…Qₙ₋₁ cùng có mặt trên n dây.",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Vẽ ký hiệu khối của thanh ghi SIPO 8 bit và ghi tên các chân.",
        ["Ký hiệu khối SRG4 ở phần “Khái niệm cốt lõi” có những chân nào? Cần thêm bao nhiêu ngõ ra song song?"],
        "Hộp ghi <strong>SRG8</strong>; bên trái có chân <strong>D</strong> (vào nối tiếp) và <strong>CK</strong> (có tam giác cạnh); bên phải có 8 ngõ ra song song <strong>Q₀…Q₇</strong>." +
          "<div style='margin-top:6px'>" + srgSymbol(8).outerHTML + "</div>",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Bên gửi phát chữ số hex 9 (= 1001₂) theo <strong>MSB trước</strong>. SIPO 4 bit ban đầu 0000. Lập bảng 4 xung và cho biết đọc Q nào là MSB. Rồi làm lại với số 1100₂ gửi MSB trước.",
        ["Viết chuỗi bit trên dây theo thứ tự thời gian trước khi dịch.", "Bit vào trước đi xa nhất, nằm ở Q nào sau 4 xung?"],
        "Số 1001₂: bit trên dây 1, 0, 0, 1; trạng thái Q₀Q₁Q₂Q₃ sau CK1…CK4: 1000, 0100, 0010, <strong>1001</strong>. MSB nằm ở <strong>Q₃</strong> (đọc Q₃Q₂Q₁Q₀ = 1001). Mẫu này đối xứng nên trông giống nhau; số không đối xứng 1100₂: bit trên dây 1, 1, 0, 0 ⇒ Q₀Q₁Q₂Q₃ = <strong>0011</strong>, đọc Q₃Q₂Q₁Q₀ = 1100₂ = 12.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Chuỗi dài 1, 0, 1, 1, 0, 1, 1, 1 đi vào SIPO 4 bit (ban đầu 0000). Đọc ngõ ra song song Q₀Q₁Q₂Q₃ sau CK4 và sau CK8.",
        ["Chia 8 bit thành hai nhóm 4 bit theo thứ tự thời gian.", "Ở CK8, bốn bit đầu đã bị đẩy ra ngoài. Chỉ còn bốn bit sau trong thanh ghi."],
        "Sau CK4 (bit 1–4 = 1, 0, 1, 1): Q₀Q₁Q₂Q₃ = <strong>1101</strong>. Sau CK8 (bit 5–8 = 0, 1, 1, 1): Q₀Q₁Q₂Q₃ = <strong>1110</strong>. (Bit vào sau cùng luôn nằm ở Q₀.)",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Nếu vi điều khiển đọc ngõ ra song song sau <strong>mỗi</strong> xung CK thay vì sau mỗi 4 xung, chuyện gì xảy ra? Giải thích bằng lời của bạn.",
        ["Xem lại trạng thái sau CK2 ở Ví dụ 2: nó có phải số 11 không?", "Một nhóm 4 bit hợp lệ cần 4 bit của <em>cùng một từ</em>."],
        "Các giá trị đọc giữa chừng trộn bit của từ cũ (hoặc các số 0 ban đầu) với bit của từ mới nên sai. Ví dụ đọc ở CK2 của Ví dụ 2 được 1100 = 12 thay vì 11. Cần một mạch đếm mod 4 báo hiệu đúng thời điểm CK4, CK8,… để chỉ đọc khi đủ 4 bit.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>SIPO = SISO + đưa ngõ ra mọi tầng ra ngoài</strong>: một dây vào, n dây ra; dùng để chuyển dữ liệu nối tiếp thành song song ở phía thu.",
        "Ngõ ra song song chỉ <strong>hợp lệ sau đủ n xung</strong>; giữa chừng là trạng thái trung gian, không có nghĩa.",
        "Hệ thống thật dùng <strong>bộ đếm mod n</strong> báo “dữ liệu sẵn sàng” để đọc đúng lúc.",
        "Gửi <strong>LSB trước</strong> ⇒ Q₀ giữ MSB (đọc Q₀Q₁Q₂Q₃); gửi <strong>MSB trước</strong> ⇒ Q cuối giữ MSB (đọc ngược).",
        "Bài sau: chiều ngược lại — nạp song song vào thanh ghi rồi dịch ra nối tiếp, cùng cách nạp song song vào–ra song song.",
      ]),
    ),
  );
}

// ============================================================================
// Helpers
// ============================================================================
const sv = (tag, attrs = {}, parent) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
};

// Một hàng sơ đồ khối đơn giản: các hộp nối bằng mũi tên.
function flowRow(labels, second = false) {
  const kids = [];
  labels.forEach((t, i) => {
    kids.push(el("div", {
      class: "small",
      style: { padding: "6px 10px", borderRadius: "8px", border: `2px solid ${second ? COLORS.butterDeep : COLORS.logic1}`, background: second ? COLORS.butter : COLORS.logic1Bg, textAlign: "center", whiteSpace: "nowrap" },
      text: t,
    }));
    if (i < labels.length - 1) kids.push(el("div", { style: { color: COLORS.text3, fontSize: "1.2em" }, text: "→" }));
  });
  return el("div", { style: { display: "flex", gap: "6px", alignItems: "center", margin: "6px 0", minWidth: "560px" } }, kids);
}

// Trò chơi: cho chuỗi bit trên dây + thứ tự gửi, học viên tính số được gửi.
function readGame() {
  const st = { value: 0, lsbFirst: true };
  const bin4 = (v) => v.toString(2).padStart(4, "0");
  const promptBox = el("div", { style: { lineHeight: "1.8" } });
  const input = el("input", {
    class: "input", type: "number", min: "0", max: "15", placeholder: "số thập phân",
    style: { width: "130px" }, "aria-label": "Số thập phân đọc được",
  });
  const feedback = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.7" } });

  function wireBits() {
    const msbToLsb = bin4(st.value).split("").map(Number);
    return st.lsbFirst ? msbToLsb.slice().reverse() : msbToLsb;
  }
  function newRound() {
    // Tránh số đối xứng (0, 6, 9, 15) để cách đọc ngược/xuôi cho kết quả khác nhau.
    const pool = [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14];
    st.value = pool[Math.floor(Math.random() * pool.length)];
    input.value = "";
    feedback.replaceChildren();
    const bits = wireBits();
    promptBox.innerHTML =
      `Bên gửi phát <strong>${st.lsbFirst ? "LSB trước" : "MSB trước"}</strong>. Bit lần lượt trên dây (CK1 → CK4): ` +
      `<span class="mono" style="font-weight:700">${bits.join(", ")}</span>. Sau 4 xung, số được gửi là bao nhiêu (thập phân)?`;
  }
  function check() {
    if (input.value === "") {
      feedback.style.color = COLORS.text2;
      feedback.textContent = "Hãy nhập một số trước khi kiểm tra.";
      return;
    }
    const bits = wireBits();
    const hist = simulate([0, 0, 0, 0], bits.map((b) => ({ mode: "right", io: { ser: b } })));
    const q = hist[4].join("");
    const msbPos = st.lsbFirst ? "Q₀" : "Q₃";
    const ok = Number(input.value) === st.value;
    feedback.style.color = ok ? COLORS.success : COLORS.error;
    feedback.innerHTML =
      `${ok ? "<strong>Đúng!</strong> " : `<strong>Chưa đúng</strong> (đáp án ${st.value}). `}` +
      `Sau 4 xung Q₀Q₁Q₂Q₃ = <span class="mono">${q}</span>. Bên gửi phát ${st.lsbFirst ? "LSB" : "MSB"} trước nên MSB nằm ở ${msbPos}; ` +
      `đọc ${st.lsbFirst ? "Q₀Q₁Q₂Q₃" : "Q₃Q₂Q₁Q₀"} = <span class="mono">${bin4(st.value)}</span>₂ = ${st.value}.`;
  }
  const modeBtns = el("div", { class: "row", style: { gap: "6px", flexWrap: "wrap", marginBottom: "8px" } });
  function drawModeBtns() {
    modeBtns.replaceChildren(
      ...[[true, "LSB trước"], [false, "MSB trước"]].map(([v, label]) =>
        el("button", { class: `btn btn-sm ${st.lsbFirst === v ? "btn-primary" : "btn-outline"}`, text: label, onclick: () => { st.lsbFirst = v; drawModeBtns(); newRound(); } })),
    );
  }
  drawModeBtns();
  newRound();
  return el("div", { class: "card", style: { padding: "14px" } }, [
    modeBtns,
    promptBox,
    el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "8px" } }, [
      input,
      el("button", { class: "btn btn-primary btn-sm", text: "Kiểm tra", onclick: check }),
      el("button", { class: "btn btn-outline btn-sm", text: "Câu mới", onclick: newRound }),
    ]),
    feedback,
  ]);
}

// Ký hiệu khối SRGn: chân D, CK (tam giác) bên trái; Q0..Q(n-1) bên phải.
function srgSymbol(n) {
  const rowH = 26;
  const H = Math.max(120, n * rowH + 40);
  const W = 165;
  const svg = sv("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Ký hiệu khối thanh ghi dịch SRG${n}` });
  svg.style.width = "165px";
  svg.style.maxWidth = "100%";
  svg.style.height = "auto";
  const bx = 55;
  const bw = 80;
  sv("rect", { x: bx, y: 10, width: bw, height: H - 20, rx: 4, fill: COLORS.surface2, stroke: COLORS.text, "stroke-width": 2 }, svg);
  const txt = (x, y, s, anchor, size = 13, weight = "400") => {
    const t = sv("text", { x, y, "text-anchor": anchor, "font-size": size, "font-weight": weight, fill: COLORS.text, "font-family": "monospace" }, svg);
    t.textContent = s;
  };
  txt(bx + bw / 2, 30, `SRG${n}`, "middle", 14, "700");
  // D input.
  const dy = 52;
  sv("line", { x1: 15, y1: dy, x2: bx, y2: dy, stroke: COLORS.text, "stroke-width": 2 }, svg);
  txt(bx + 6, dy + 4, "D", "start");
  txt(12, dy - 6, "vào nối tiếp", "start", 9);
  // CK input with edge triangle.
  const cy = H - 34;
  sv("line", { x1: 15, y1: cy, x2: bx, y2: cy, stroke: COLORS.text, "stroke-width": 2 }, svg);
  sv("polygon", { points: `${bx},${cy - 7} ${bx + 11},${cy} ${bx},${cy + 7}`, fill: "none", stroke: COLORS.text, "stroke-width": 1.5 }, svg);
  txt(bx + 16, cy + 4, "CK", "start");
  // Parallel outputs.
  for (let i = 0; i < n; i++) {
    const y = 52 + i * rowH;
    sv("line", { x1: bx + bw, y1: y, x2: bx + bw + 22, y2: y, stroke: COLORS.text, "stroke-width": 2 }, svg);
    txt(bx + bw - 6, y + 4, `Q${sub(i)}`, "end");
  }
  return svg;
}

// Bảng trạng thái SIPO dựng từ mô phỏng (shift-register.js). bits = các bit gửi theo thời gian.
// validAt = số xung mà từ đó trạng thái "hợp lệ" (undefined: không có cột này).
function sipoTable(bits, n, { validAt, notes = {}, showCount = false } = {}) {
  const hist = simulate(new Array(n).fill(0), bits.map((b) => ({ mode: "right", io: { ser: b } })));
  const cell = (v, extra = {}) => el("td", {
    class: "mono",
    style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra },
    text: String(v),
  });
  const rows = hist.map((q, k) => {
    const ok = validAt !== undefined && k > 0 && k % validAt === 0;
    const cols = [
      el("td", { class: "mono", style: { textAlign: "center" }, text: k === 0 ? "đầu" : `CK${k}` }),
      el("td", { class: "mono", style: { textAlign: "center" }, text: k === 0 ? "–" : String(bits[k - 1]) }),
      ...q.map((v) => cell(v, { fontWeight: "700" })),
    ];
    if (showCount) cols.push(el("td", { class: "mono", style: { textAlign: "center" }, text: String(k % validAt) }));
    if (validAt !== undefined) {
      cols.push(el("td", { class: "small", style: { textAlign: "center", fontWeight: ok ? "700" : "400", color: ok ? COLORS.success : COLORS.text2 }, text: k === 0 ? "" : ok ? "có" : "chưa" }));
    }
    cols.push(el("td", { class: "small text-2", text: notes[k] || "" }));
    return el("tr", { style: validAt !== undefined && k > 0 && k % validAt === 0 ? { background: COLORS.butter } : {} }, cols);
  });
  const head = ["Sau xung", "Bit trên dây", ...Array.from({ length: n }, (_, i) => `Q${sub(i)}`)];
  if (showCount) head.push(`Đếm (mod ${validAt})`);
  if (validAt !== undefined) head.push("Hợp lệ?");
  head.push("Ghi chú");
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", margin: "8px 0" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "320px" } }, [
      el("thead", {}, [el("tr", {}, head.map((h) => el("th", { style: { textAlign: "center" }, text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}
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

function tryBox(prompt, answer) {
  return el("div", { class: "card card-soft-mint", style: { padding: "12px", marginTop: "10px" } }, [
    el("strong", { text: "Tự thử (dự đoán trước, rồi mới mở đáp án): " }),
    el("span", { html: prompt }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { text: "Xem đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
      el("div", { class: "small", style: { paddingTop: "6px" }, html: answer }),
    ]),
  ]);
}
