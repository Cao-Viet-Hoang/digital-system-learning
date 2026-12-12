// Lesson 67: Thanh ghi dịch vào nối tiếp - ra nối tiếp, SISO (C9-L2).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { sub } from "../utils/mux.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { simulate, toTimingSignals, shiftRegisterWidget } from "../utils/shift-register.js";

const sb = (i) => `<sub>${i}</sub>`;
const Q = (i) => `Q${sb(i)}`;
const DIN = "D<sub>in</sub>";

export default {
  id: "siso-shift-register",
  order: 67,
  title: "Thanh ghi dịch SISO",
  subtitle: "Đưa từng bit vào, lấy từng bit ra: bit vào trước thì ra trước.",
  objective:
    "Vẽ sơ đồ thanh ghi SISO 4 bit dùng flip-flop D; lập bảng trạng thái khi dịch một chuỗi bit vào và ra; vẽ giản đồ thời gian Q₀…Q₃; tính số xung cần để một bit đi từ ngõ vào đến ngõ ra.",
  render,
};

// ----------------------------------------------------------------------------
// Data used by the worked examples. Every number on screen comes from simulate().
// ----------------------------------------------------------------------------
const stepsOf = (bits) => bits.map((b) => ({ mode: "right", io: { ser: b } }));
const run = (q0, bits) => simulate(q0, stepsOf(bits));

const VD1_BITS = [1, 0, 1, 1, 0, 0, 0, 0];
const VD1 = run([0, 0, 0, 0], VD1_BITS);
const VD2_BITS = [1, 1, 0, 0, 1, 0];
const VD2 = run([0, 0, 0, 0], VD2_BITS);

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>vẽ</strong> sơ đồ thanh ghi dịch SISO 4 bit từ 4 flip-flop D và <strong>viết</strong> phương trình ngõ vào của từng tầng;" }),
        el("li", { html: "<strong>lập</strong> bảng trạng thái khi đưa một chuỗi bit vào, rồi dịch chuỗi đó ra;" }),
        el("li", { html: "<strong>vẽ và đọc</strong> giản đồ thời gian " + Q(0) + "…" + Q(3) + ", nhận ra mỗi tầng là tầng trước trễ một chu kỳ;" }),
        el("li", { html: "<strong>tính</strong> sau bao nhiêu xung CK một bit đi từ ngõ vào đến ngõ ra." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại flip-flop D và ý tưởng thanh ghi dịch ở bài 66, cách xóa bằng " + ov("CLR") + " ở bài 48, và ký hiệu " + "Q<sub>n</sub>, Q<sub>n+1</sub> ở bài 49.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: ống chứa 4 viên bi",
      p("Hãy tưởng tượng một ống nhỏ chỉ chứa vừa <strong>4 viên bi</strong> xếp thành một hàng. Mỗi nhịp “tích”, bạn nhét một viên mới vào đầu trái; cả hàng bị đẩy sang phải một ô; viên ở ô ngoài cùng bên phải rơi ra khỏi ống."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "bạn nhét lần lượt 4 viên có màu <strong>1, 0, 1, 1</strong> (viên “1” vào trước). Ở đầu bên phải, viên nào lộ ra đầu tiên, và sau mấy nhịp thì bạn thấy nó?" }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Viên vào <strong>đầu tiên</strong> (bit 1) cũng là viên lộ ra <strong>đầu tiên</strong> ở đầu phải, ngay sau nhịp thứ <strong>4</strong>: nó phải đi qua đủ 4 ô. Sau đó các viên còn lại lần lượt ra theo đúng thứ tự 0, 1, 1." }),
        ]),
      ]),
      p("Thanh ghi dịch SISO chính là “ống bi” này, nhưng làm bằng flip-flop: mỗi ô là một flip-flop D giữ một bit, và nhịp “tích” là cạnh lên của xung CK."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von này khác thực tế ở đâu? " }),
        el("span", { html: "viên bi là vật thật, di chuyển từ ô này sang ô kia. Trong mạch, không có gì “di chuyển”: mỗi flip-flop chỉ <em>chép</em> giá trị mà flip-flop đứng trước đang giữ rồi tự ghi đè lên giá trị cũ của mình. Kết quả nhìn từ ngoài giống như bit chạy sang phải." }),
      ]),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Sơ đồ: 4 flip-flop D nối thành chuỗi" }),
      p("Lấy 4 flip-flop D (FF) và nối chúng theo hàng ngang. Đặt tên FF0, FF1, FF2, FF3 từ <strong>trái sang phải</strong>: FF0 là FF gần nơi bit đi vào nhất, ngõ ra của nó là " + Q(0) + "; cứ thế tới FF3 với ngõ ra " + Q(3) + "."),
      chainDiagram({}),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Ngõ vào nối tiếp</strong> (serial input, " + DIN + "): chỗ bit mới đi vào, nối với ngõ D của FF0. Mỗi xung CK chỉ nhận <em>một</em> bit." }),
        el("li", { html: "<strong>Ngõ ra nối tiếp</strong> (serial output, SO): ngõ ra của FF cuối cùng, ở đây là SO = " + Q(3) + ". Mỗi xung CK ta nhìn thấy <em>một</em> bit ở đây." }),
        el("li", { html: "Ngõ D của mỗi FF còn lại nối với ngõ Q của FF đứng ngay trước nó: D" + sb(1) + " = " + Q(0) + ", D" + sb(2) + " = " + Q(1) + ", D" + sb(3) + " = " + Q(2) + "." }),
        el("li", { html: "<strong>CK nối chung</strong> vào cả 4 FF, nên cả 4 FF nhận cạnh lên cùng một lúc." }),
        el("li", { html: "Hai ngõ không đồng bộ " + ov("PRE") + " và " + ov("CLR") + " (bài 48) đều tác động ở mức 0, nên khi không dùng ta nối chúng lên mức 1. Muốn xóa cả hàng về 0000, ta đưa " + ov("CLR") + " xuống 0 một thoáng." }),
      ]),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Quy ước đọc trạng thái trong cả chương: " }),
        el("span", { html: "luôn viết theo thứ tự trên sơ đồ <span class='mono'>" + Q(0) + Q(1) + Q(2) + Q(3) + "</span> (trái sang phải) và luôn ghi nhãn đó, ví dụ “" + Q(0) + Q(1) + Q(2) + Q(3) + " = 1000”. Một số giáo trình viết ngược " + Q(3) + Q(2) + Q(1) + Q(0) + "; nếu bạn so sánh với sách, hãy đối chiếu nhãn trước khi đọc chuỗi bit." }),
      ]),
      p("<strong>Tóm ý:</strong> SISO là chuỗi FF D, bit đi vào ở FF0 và đi ra ở FF cuối; CK chung cho mọi tầng."),

      el("h3", { text: "Phương trình chuyển trạng thái" }),
      p("Ở bài 49 ta đã biết flip-flop D có Q" + sb("n+1") + " = D: sau cạnh CK, Q nhận giá trị mà D có ngay <em>trước</em> cạnh. Áp vào từng tầng (D nối như sơ đồ trên), ta được 4 phương trình:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", fontSize: "15px", overflowX: "auto" }, html:
        "(" + Q(0) + ")<sub>n+1</sub> = " + DIN + "<br>(" + Q(1) + ")<sub>n+1</sub> = (" + Q(0) + ")<sub>n</sub><br>(" + Q(2) + ")<sub>n+1</sub> = (" + Q(1) + ")<sub>n</sub><br>(" + Q(3) + ")<sub>n+1</sub> = (" + Q(2) + ")<sub>n</sub>" }),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Đọc hai loại chỉ số: " }),
        el("span", { html: "chỉ số <em>dưới</em> của Q (Q" + sb(0) + "…Q" + sb(3) + ") là <strong>số thứ tự flip-flop</strong>. Chỉ số <em>n</em> và <em>n+1</em> đặt <em>ngoài ngoặc</em> là <strong>thời điểm</strong>: n = ngay trước cạnh CK, n+1 = ngay sau cạnh CK đó. Vậy (" + Q(1) + ")<sub>n+1</sub> = (" + Q(0) + ")<sub>n</sub> đọc là: “Q" + sb(1) + " sau xung bằng Q" + sb(0) + " trước xung”." }),
      ]),
      p("Điểm mấu chốt: vế phải luôn là giá trị <strong>cũ</strong> (thời điểm n). Vì cả 4 FF cùng lấy mẫu tại một cạnh, không FF nào thấy giá trị mới của FF bên cạnh."),
      exampleCard("Ví dụ minh hoạ 1: một xung CK trên thanh ghi 4 bit", {
        given: "Thanh ghi SISO 4 bit đang ở " + Q(0) + Q(1) + Q(2) + Q(3) + " = 1011 và " + DIN + " = 0. Một cạnh lên của CK xuất hiện. Tìm trạng thái sau xung.",
        steps: [
          ["Chép các giá trị cũ: (" + Q(0) + ")<sub>n</sub> = 1, (" + Q(1) + ")<sub>n</sub> = 0, (" + Q(2) + ")<sub>n</sub> = 1, (" + Q(3) + ")<sub>n</sub> = 1, và " + DIN + " = 0.", "Mọi phương trình đều dùng giá trị ngay trước cạnh, nên ta ghi chúng ra trước khi tính."],
          ["(" + Q(0) + ")<sub>n+1</sub> = " + DIN + " = <strong>0</strong>.", "FF0 lấy bit mới từ ngõ vào nối tiếp."],
          ["(" + Q(1) + ")<sub>n+1</sub> = (" + Q(0) + ")<sub>n</sub> = <strong>1</strong>.", "D" + sb(1) + " nối với Q" + sb(0) + ", và Q" + sb(0) + " <em>cũ</em> là 1."],
          ["(" + Q(2) + ")<sub>n+1</sub> = (" + Q(1) + ")<sub>n</sub> = <strong>0</strong>;  (" + Q(3) + ")<sub>n+1</sub> = (" + Q(2) + ")<sub>n</sub> = <strong>1</strong>.", "Cùng lý do: mỗi tầng chép tầng trước theo giá trị cũ. Giá trị cũ " + Q(3) + " = 1 không được chép đi đâu: nó bị đẩy ra ngoài."],
        ],
        result: Q(0) + Q(1) + Q(2) + Q(3) + " = <strong>0101</strong>.",
        check: "Cách kiểm tra độc lập: “dịch phải” nghĩa là bỏ bit cuối của 1011 (còn 101) rồi thêm " + DIN + " = 0 vào đầu trái: 0 + 101 = 0101. Khớp.",
        mistake: "Tính tuần tự từ " + Q(0) + " sang " + Q(3) + " mà dùng giá trị <em>mới</em>: " + Q(0) + " = 0, rồi " + Q(1) + " = " + Q(0) + " mới = 0, … ra 0000. Sai, vì các FF đổi cùng lúc. Mẹo khi tính tay: cập nhật từ " + Q(3) + " ngược về " + Q(0) + ", khi đó giá trị tầng trước chưa bị ghi đè.",
        tryIt: "Thanh ghi đang ở " + Q(0) + Q(1) + Q(2) + Q(3) + " = 1100, " + DIN + " = 1. Trạng thái sau xung là gì?",
        tryAnswer: "1110: " + Q(0) + " = 1 (từ " + DIN + "), " + Q(1) + " = " + Q(0) + " cũ = 1, " + Q(2) + " = " + Q(1) + " cũ = 1, " + Q(3) + " = " + Q(2) + " cũ = 0.",
      }),

      el("h3", { text: "Vào trước – ra trước và độ trễ" }),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Vào trước – ra trước (FIFO, first in – first out): " }),
        el("span", { html: "bit nào đi vào trước thì cũng ra ở ngõ ra nối tiếp trước. Thứ tự các bit ở ngõ ra giống hệt thứ tự ở ngõ vào, chỉ muộn hơn." }),
      ]),
      p("Muộn bao nhiêu? Mỗi xung CK, một bit chỉ tiến được <strong>một tầng</strong>. Bit đi vào " + Q(0) + " ở xung k (tức bit gửi ở xung thứ k) cần thêm n − 1 xung để tiến tới tầng cuối của thanh ghi n bit:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "16px" }, html: "bit gửi ở xung k  ⇒  có ở Q cuối sau xung <strong>k + (n − 1)</strong>" }),
      p("Từ đó suy ra ba mốc cho thanh ghi n bit, nếu bắt đầu gửi từ xung 1 và gửi liên tục:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "sau xung <strong>n</strong>: cả n bit đã nằm trong thanh ghi, bit đầu tiên đã ở SO;" }),
        el("li", { html: "sau xung <strong>2n − 1</strong>: bit cuối cùng vừa tới SO, tức mọi bit đã được “đọc” ở ngõ ra;" }),
        el("li", { html: "sau xung <strong>2n</strong> (nếu từ xung n + 1 trở đi ta đưa vào toàn số 0): thanh ghi trở về toàn 0." }),
      ]),
      el("div", { class: "card", style: { padding: "12px", marginTop: "8px" }, html:
        "<strong>Ký hiệu khối:</strong> trong sơ đồ lớn, người ta không vẽ từng FF mà vẽ một hộp ghi <span class='mono'>SRG n</span> (SRG = shift register, thanh ghi dịch). Ví dụ <span class='mono'>SRG8</span> là thanh ghi dịch 8 bit. Hộp có chân D (ngõ vào nối tiếp), chân CK có dấu tam giác (nhạy cạnh) và các ngõ ra Q, " + ov("Q") + " của tầng cuối." }),
      exampleCard("Ví dụ minh hoạ 2: bit gửi ở xung k ra ở đâu, lúc nào?", {
        given: "(a) Thanh ghi 4 bit, bit gửi ở xung 2. (b) Thanh ghi 6 bit, bit gửi ở xung 3. (c) Một khối SRG8, bit gửi ở xung 1. Mỗi trường hợp hỏi: sau xung nào bit tới Q cuối?",
        steps: [
          ["(a) n = 4, k = 2: k + (n − 1) = 2 + 3 = <strong>xung 5</strong>.", "Bit vào " + Q(0) + " ở xung 2, rồi xung 3, 4, 5 đẩy nó lần lượt qua " + Q(1) + ", " + Q(2) + ", " + Q(3) + ": đúng 3 bước nữa."],
          ["(b) n = 6, k = 3: 3 + 5 = <strong>xung 8</strong>.", "Cùng công thức; thanh ghi dài hơn nên đường đi dài hơn."],
          ["(c) SRG8 nghĩa là n = 8, k = 1: 1 + 7 = <strong>xung 8</strong> (ra ở Q" + sb(7) + ").", "Bit đầu tiên luôn ra sau đúng n xung: k = 1 nên k + (n − 1) = n."],
        ],
        result: "(a) sau xung 5, ở " + Q(3) + ";  (b) sau xung 8, ở " + Q(5) + ";  (c) sau xung 8, ở " + Q(7) + ".",
        check: "Mô phỏng: (a) gửi 1, 0, 1, 1 vào thanh ghi 4 bit: bit gửi ở xung 2 là 0, và cột " + Q(3) + " ở bảng của Ví dụ minh hoạ 3 (mục 4) đúng bằng 0 sau xung 5. (b) Mô phỏng thanh ghi 6 bit với bit 1 duy nhất gửi ở xung 3: trạng thái sau xung 8 là 000001 (bit 1 ở Q" + sb(5) + "). Khớp.",
        mistake: "Dùng k + n (xung 6 ở câu a): sai, vì ở xung k bit đã vào " + Q(0) + " rồi, nên chỉ còn n − 1 bước.",
        tryIt: "Thanh ghi 5 bit; bit gửi ở xung 4 tới Q cuối sau xung mấy?",
        tryAnswer: "4 + (5 − 1) = 8, tức sau xung 8.",
      }),
      p("<strong>Tóm ý:</strong> " + "phương trình: D" + sb(0) + " = " + DIN + ", D" + sb("i") + " = Q" + sb("i−1") + "; bit gửi ở xung k tới Q cuối sau xung k + n − 1."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: đưa chuỗi bit vào rồi lấy ra",
      p("Hai ví dụ dưới đây dùng đúng các phương trình ở mục trên. Hãy thử tự điền bảng trước khi nhìn."),
      exampleCard("Ví dụ minh hoạ 3: dịch vào rồi dịch ra (4 bit)", {
        given: "Thanh ghi SISO 4 bit, ban đầu " + Q(0) + Q(1) + Q(2) + Q(3) + " = 0000 (vừa xóa). Gửi lần lượt <strong>1, 0, 1, 1</strong> ở CK1…CK4 (bit 1 vào trước), sau đó giữ " + DIN + " = 0 ở CK5…CK8. Lập bảng trạng thái và theo dõi SO.",
        table: stateTable(VD1, VD1_BITS, [
          "đã xóa",
          "bit thứ 1 vào " + Q(0),
          "bit thứ 1 tiến sang " + Q(1),
          "",
          "đủ 4 bit; SO = bit thứ 1",
          "SO = bit thứ 2",
          "SO = bit thứ 3",
          "SO = bit thứ 4",
          "thanh ghi đã rỗng",
        ]),
        steps: [
          ["<strong>CK1–CK4 (nạp):</strong> mỗi xung ta áp (" + Q(0) + ")<sub>n+1</sub> = " + DIN + " và cho các tầng sau chép tầng trước. Sau CK4 ta có " + Q(0) + Q(1) + Q(2) + Q(3) + " = 1101.", "Mỗi xung dịch đúng một ô nên sau 4 xung bit thứ 1 đã đi qua 4 ô. Nó nằm xa nhất, ở " + Q(3) + "; bit gửi sau cùng (bit thứ 4) mới nằm ở " + Q(0) + "."],
          ["<strong>CK5–CK8 (đẩy ra):</strong> " + DIN + " = 0, nên mỗi xung “số 0” đi vào " + Q(0) + " và đẩy cả hàng sang phải. Cột " + Q(3) + " (SO) lần lượt hiện bit thứ 2, 3, 4.", "Phương trình không đổi; chỉ có giá trị " + DIN + " khác. Các bit cũ bị đẩy qua " + Q(3) + " rồi mất."],
          ["Sau CK8 mọi tầng bằng 0.", "Bốn số 0 liên tiếp đã thay chỗ cả 4 bit cũ."],
        ],
        result: "SO sau CK4, CK5, CK6, CK7 lần lượt là <strong>1, 0, 1, 1</strong>; thanh ghi rỗng sau CK8.",
        check: "Chuỗi ra (1, 0, 1, 1) trùng chuỗi vào, đúng tính chất vào trước – ra trước. Bit thứ 1 vào ở CK1 và ra ở " + Q(3) + " sau CK4 = 1 + (4 − 1), khớp công thức ở mục 3. Bit thứ 4 (vào ở CK4) ra sau CK7 = 4 + 3. Khớp.",
        mistake: "Đọc trạng thái sau CK4 là “1011” theo thứ tự gửi. Sai: theo nhãn " + Q(0) + Q(1) + Q(2) + Q(3) + " nó là 1101, vì bit gửi sớm nhất đã chạy xa nhất về bên phải. Luôn đọc theo nhãn Q.",
        tryIt: "Cùng thanh ghi, ban đầu 0000, gửi 0, 1, 0, 0. Sau CK4, " + Q(0) + Q(1) + Q(2) + Q(3) + " là gì? (Dự đoán trước: bit nào nằm ở " + Q(3) + "?)",
        tryAnswer: "<span class='mono'>" + run([0, 0, 0, 0], [0, 1, 0, 0]).pop().join("") + "</span>: " + Q(3) + " = bit thứ 1 = 0, " + Q(2) + " = bit thứ 2 = 1, " + Q(1) + " = bit thứ 3 = 0, " + Q(0) + " = bit thứ 4 = 0.",
      }),

      exampleCard("Ví dụ minh hoạ 4: vẽ giản đồ thời gian", {
        given: "Thanh ghi SISO 4 bit, ban đầu 0000. Ngõ vào " + DIN + " tại các cạnh lên CK1…CK6 lần lượt là <strong>1, 1, 0, 0, 1, 0</strong>. Lập bảng trạng thái, rồi vẽ giản đồ " + Q(0) + "…" + Q(3) + ".",
        table: stateTable(VD2, VD2_BITS, []),
        steps: [
          ["<strong>Lập bảng:</strong> mỗi hàng lấy hàng trên làm giá trị cũ, thêm " + DIN + " của xung đó, áp 4 phương trình.", "Giống Ví dụ 3; chỉ khác chuỗi vào."],
          ["<strong>Chuyển bảng sang dạng sóng:</strong> mỗi xung là một khoảng trên trục thời gian; trong khoảng đó, mỗi Q giữ nguyên giá trị ở hàng tương ứng của bảng (cạnh lên ở giữa khoảng, Q đổi ngay sau cạnh).", "Q chỉ có thể đổi tại cạnh lên của CK, nên giữa hai cạnh dạng sóng là đường nằm ngang."],
          ["<strong>Đọc dạng sóng từng tầng:</strong> " + Q(0) + " = 1 1 0 0 1 0; " + Q(1) + " = 0 1 1 0 0 1; " + Q(2) + " = 0 0 1 1 0 0; " + Q(3) + " = 0 0 0 1 1 0 (từng giá trị sau CK1…CK6).", "Đây là các cột của bảng, đọc từ trên xuống."],
        ],
        figure: waveFigure(VD2, VD2_BITS),
        result: "Giản đồ ở trên. Dạng sóng mỗi tầng giống tầng trước nhưng <strong>trượt sang phải đúng một ô</strong> (trễ một chu kỳ).",
        check: "So sánh " + Q(1) + " với " + Q(0) + ": " + Q(0) + " = 1 1 0 0 1 0 trượt phải một ô (thêm 0 ở đầu) cho 0 1 1 0 0 1 = " + Q(1) + ". Trượt tiếp hai ô nữa: " + Q(3) + " = 0 0 0 1 1 0 = " + Q(0) + " trượt ba ô. Khớp.",
        mistake: "Vẽ cạnh đổi của " + Q(1) + " trước cạnh CK, như thể nó nhìn thấy giá trị mới của " + Q(0) + ". Sai: " + Q(1) + " chỉ thấy " + Q(0) + " <em>cũ</em>, nên " + Q(1) + " luôn chậm hơn " + Q(0) + " đúng một xung.",
        tryIt: "Thêm xung CK7 với " + DIN + " = 1. Trạng thái " + Q(0) + Q(1) + Q(2) + Q(3) + " sau CK7 là gì?",
        tryAnswer: "<span class='mono'>" + run([0, 0, 0, 0], [...VD2_BITS, 1]).pop().join("") + "</span>: từ 0100, " + Q(0) + " = 1, " + Q(1) + " = 0, " + Q(2) + " = 1, " + Q(3) + " = 0.",
      }),

      el("div", { class: "card card-soft-peach", style: { marginTop: "12px" } }, [
        el("h3", { text: "Lỗi thường gặp với thanh ghi SISO", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8" } }, [
          el("li", { html: "<strong>Nghĩ bit gửi đầu tiên nằm ở " + Q(0) + "</strong> khi đã nạp đủ. Thật ra nó đã đi xa nhất, nằm ở " + Q(3) + "; " + Q(0) + " giữ bit gửi sau cùng." }),
          el("li", { html: "<strong>Cập nhật tuần tự</strong> từ " + Q(0) + " sang " + Q(3) + " bằng giá trị mới, ra toàn bit bằng " + DIN + ". Hãy luôn dùng giá trị cũ; khi tính tay, cập nhật từ " + Q(3) + " ngược về " + Q(0) + "." }),
          el("li", { html: "<strong>Đếm sai độ trễ</strong>: dùng n thay cho n − 1 (hoặc ngược lại). Hãy nhớ: bit đã vào " + Q(0) + " ở xung k thì chỉ còn n − 1 bước." }),
        ]),
      ]),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: tự tay đẩy bit qua thanh ghi",
      p("Widget dưới đây là thanh ghi SISO với đủ phần: sơ đồ, bảng trạng thái và giản đồ thời gian. Công tắc <strong>" + DIN + "</strong> chọn bit đi vào ở xung kế tiếp; nút <strong>Xung CK ↑</strong> cấp một cạnh lên. Hãy bật chế độ dự đoán: bấm vào từng " + Q("i") + " để đoán giá trị sau xung <em>trước</em> khi bấm Xung CK, widget sẽ báo đúng hay sai."),
      shiftRegisterWidget({ n: 4, mode: "siso", predict: true, allowN: [4, 8], serLabel: "D_in" }),
      el("div", { class: "card card-soft-sky", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Hãy thử", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.8" } }, [
          el("li", { html: "Bấm Xóa. Nhập chuỗi <span class='mono'>1011</span> vào ô “Gửi tự động” rồi bấm Xung CK đúng 4 lần. Đối chiếu bảng với Ví dụ minh hoạ 3." }),
          el("li", { html: "Công tắc " + DIN + " sau khi gửi xong vẫn giữ giá trị của bit cuối (1). Hãy bấm để đưa về <strong>0</strong>, rồi bấm Xung CK thêm 4 lần. Cột " + Q(3) + " có đọc lại đúng 1, 0, 1, 1 không?" }),
          el("li", { html: "Bấm Xóa, chọn n = 8, giữ " + DIN + " = 1 và bấm Xung CK. Sau xung thứ mấy thì " + Q(7) + " mới lên 1? Đối chiếu với công thức k + (n − 1)." }),
          el("li", { html: "Quan sát giản đồ: dòng " + Q(1) + " có phải luôn là dòng " + Q(0) + " trượt sang phải một ô không?" }),
        ]),
      ]),
      el("div", { class: "card card-soft-mint", style: { padding: "14px", marginTop: "12px" } }, [
        el("h3", { text: "Ví dụ thực tế: làm trễ một dòng bit", style: { marginTop: 0 } }),
        el("p", { html: "Trong các thiết bị xử lý tín hiệu số (chẳng hạn bộ lọc âm thanh số, hoặc mạch cần căn hai tín hiệu đến lệch nhau vài nhịp), người ta thường phải <strong>làm trễ một dòng bit đúng một số nhịp clock</strong> rồi mới dùng. Thanh ghi SISO làm việc này trực tiếp: tầng cuối là bản sao của tầng đầu, chậm hơn đúng số tầng đã đi qua." }),
        el("p", { html: "Ví dụ với số nhỏ: CK = 2 kHz nên chu kỳ là 1 / 2000 s = 0,5 ms. Thanh ghi 4 bit cho " + Q(3) + " trễ 3 chu kỳ so với " + Q(0) + ", tức 3 × 0,5 = <strong>1,5 ms</strong>. Nếu không có thanh ghi dịch, ta phải tự đo thời gian bằng một mạch riêng và <em>cất giữ</em> từng bit đến lúc cần; thanh ghi SISO vừa cất vừa trả bit đúng nhịp." }),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> muốn " + Q("cuối") + " trễ 4 ms so với " + Q(0) + " khi CK = 2 kHz thì cần bao nhiêu flip-flop? (Mở đáp án ở Bài tập 4.)" }),
      ]),
      p("<strong>Tóm ý:</strong> khi tự bấm, bạn thấy cả hàng dịch một ô mỗi xung, bit đầu ra sau n xung, và dạng sóng mỗi tầng trễ hơn tầng trước một chu kỳ."),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("siso-shift-register", [
      {
        prompt: "Thanh ghi SISO 4 bit, ban đầu 0000, gửi lần lượt 1, 1, 0, 1. Sau CK4, " + Q(0) + Q(1) + Q(2) + Q(3) + " = ?",
        options: [{ label: "1101" }, { label: "1011" }, { label: "0111" }, { label: "1110" }],
        answer: 1,
        hint: "Bit gửi sau cùng nằm ở " + Q(0) + ", bit gửi đầu tiên đã đi xa nhất.",
        explanation: Q(0) + " = bit thứ 4 = 1, " + Q(1) + " = bit thứ 3 = 0, " + Q(2) + " = bit thứ 2 = 1, " + Q(3) + " = bit thứ 1 = 1. Từng bước: 0000 → 1000 → 1100 → 0110 → 1011.",
      },
      {
        prompt: "Thanh ghi SISO 8 bit: bit gửi ở CK1 xuất hiện ở " + Q(7) + " sau xung thứ mấy?",
        options: [{ label: "1" }, { label: "7" }, { label: "8" }, { label: "9" }],
        answer: 2,
        hint: "Dùng k + (n − 1) với k = 1, n = 8.",
        explanation: "1 + (8 − 1) = 8. Ở xung 1 bit đã vào " + Q(0) + "; còn 7 bước nữa để tới " + Q(7) + ", mỗi xung một bước.",
      },
      {
        prompt: "So với thứ tự bit ở ngõ vào, thứ tự bit ở ngõ ra nối tiếp của thanh ghi SISO là:",
        options: [{ label: "giống hệt (vào trước – ra trước)" }, { label: "đảo ngược" }, { label: "ngẫu nhiên" }, { label: "tùy số bit của thanh ghi" }],
        answer: 0,
        hint: "Hãy nhớ ống bi: viên nào vào ống trước thì lộ ra đầu kia trước.",
        explanation: "Bit vào trước đi trước trong “hàng” nên ra trước. Ở Ví dụ 3, vào 1, 0, 1, 1 thì ra cũng 1, 0, 1, 1.",
      },
      {
        prompt: "Thanh ghi 4 bit đang chứa đủ 4 bit dữ liệu. Cần thêm bao nhiêu xung (với " + DIN + " = 0) để thanh ghi trở về 0000?",
        options: [{ label: "1" }, { label: "3" }, { label: "4" }, { label: "8" }],
        answer: 2,
        hint: "Mỗi xung đẩy một số 0 vào " + Q(0) + "; cần thay cả 4 ô.",
        explanation: "Cần 4 xung để 4 số 0 thay chỗ cả 4 bit cũ (ở Ví dụ 3 là CK5…CK8). Lưu ý: nếu chỉ hỏi “đọc hết các bit ở SO” thì sau 3 xung bit cuối đã tới " + Q(3) + " (đọc được), còn xung thứ 4 mới đẩy nó ra và làm thanh ghi về 0000.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án. Luôn đọc trạng thái theo thứ tự " + Q(0) + Q(1) + Q(2) + Q(3) + "."),
      exercise(
        "Bài 1 (dễ)",
        "Thanh ghi SISO 4 bit, ban đầu 0000, gửi lần lượt 0, 1, 1, 1. Lập bảng trạng thái sau 4 xung.",
        ["Mỗi xung: " + Q(0) + " nhận " + DIN + ", các tầng sau chép tầng trước (giá trị cũ).", "Bắt đầu từ 0000 với " + DIN + " = 0 ở CK1."],
        "Sau CK1…CK4: <span class='mono'>" + run([0, 0, 0, 0], [0, 1, 1, 1]).slice(1).map((q) => q.join("")).join(", ") + "</span>.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Thanh ghi SISO 5 bit " + Q(0) + Q(1) + Q(2) + Q(3) + Q(4) + ", ban đầu 00000. " + DIN + " tại CK1…CK5 là 1, 0, 0, 1, 1. Vẽ giản đồ " + Q(0) + "…" + Q(4) + " và cho trạng thái sau CK5.",
        ["Lập bảng 5 hàng như Ví dụ 4, rồi đọc từng cột thành dạng sóng.", "Kiểm tra: mỗi cột là cột bên trái trượt phải một ô."],
        "Sau CK1…CK5: <span class='mono'>" + run([0, 0, 0, 0, 0], [1, 0, 0, 1, 1]).slice(1).map((q) => q.join("")).join(", ") + "</span>. Vậy " + Q(0) + Q(1) + Q(2) + Q(3) + Q(4) + " = <strong>11001</strong>.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Thanh ghi SISO 4 bit, ban đầu 0000. Giản đồ cho " + Q(3) + " sau CK1…CK6 là 0 0 0 1 0 1. Hỏi " + DIN + " tại CK1, CK2, CK3.",
        ["" + Q(3) + " sau xung k bằng " + DIN + " tại xung k − 3.", "Q" + sb(3) + " sau CK4, CK5, CK6 (là 1, 0, 1) ứng với " + DIN + " tại CK1, CK2, CK3."],
        DIN + " tại CK1, CK2, CK3 = <strong>1, 0, 1</strong>. Kiểm tra: gửi 1, 0, 1, 0, 0, 0 cho " + Q(3) + " = " + run([0, 0, 0, 0], [1, 0, 1, 0, 0, 0]).slice(1).map((q) => q[3]).join(" ") + ".",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao thanh ghi SISO dùng được làm <strong>mạch làm trễ</strong> tín hiệu số? Với thanh ghi 8 bit và CK = 1 MHz, dạng sóng " + Q(7) + " trễ bao lâu so với " + Q(0) + "? Và (ví dụ thực tế ở mục 5) CK = 2 kHz, cần bao nhiêu flip-flop để " + Q("cuối") + " trễ 4 ms so với " + Q(0) + "?",
        ["So sánh dạng sóng " + Q(3) + " với " + Q(0) + " ở Ví dụ 4: trễ mấy ô?", "Mỗi tầng trễ một chu kỳ; 1 MHz ⇒ chu kỳ 1 µs. Tầng thứ i trễ i chu kỳ so với " + Q(0) + "."],
        "Mỗi tầng chép lại tầng trước sau đúng một chu kỳ, nên dạng sóng ở tầng cuối giống hệt ở " + Q(0) + " nhưng muộn hơn. " + Q(7) + " trễ 7 chu kỳ = <strong>7 µs</strong> so với " + Q(0) + " (bit có ở " + Q(0) + " sau cạnh k thì có ở " + Q(7) + " sau cạnh k + 7). Câu cuối: chu kỳ 0,5 ms, 4 ms = 8 chu kỳ; trễ so với " + Q(0) + " là n − 1 chu kỳ nên n − 1 = 8, n = <strong>9</strong> flip-flop.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "SISO: D" + sb(0) + " = " + DIN + ", D" + sb("i") + " = Q" + sb("i−1") + ", ngõ ra nối tiếp SO là Q của tầng cuối; CK chung cho mọi tầng.",
        "Mỗi xung, mọi bit dịch một vị trí <strong>cùng lúc</strong> (dùng giá trị cũ). Bit gửi sau cùng nằm ở " + Q(0) + ", bit gửi đầu tiên nằm xa nhất.",
        "Vào trước – ra trước: bit gửi ở xung k ra ở Q cuối sau xung k + n − 1. Nạp đủ n bit mất n xung, đẩy hết ra mất thêm n xung.",
        "Trên giản đồ, mỗi tầng là tầng trước trễ một chu kỳ clock; vì vậy SISO dùng được làm mạch làm trễ tín hiệu số.",
        "Bài kế tiếp: SIPO, vẫn nạp từng bit nhưng đọc <strong>cùng lúc</strong> ở mọi " + Q("i") + ", nhờ đó đổi dữ liệu nối tiếp thành song song.",
      ]),
    ),
  );
}

// ============================================================================
// Static pieces
// ============================================================================

const tdS = { textAlign: "center", padding: "4px 8px" };

// Worked-example card: given, optional table/steps/figure, then hidden result, check, mistake and a "try it" item.
function exampleCard(title, { given, table, steps, figure, result, check, mistake, tryIt, tryAnswer }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    table || null,
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    figure || null,
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
    ...(tryIt
      ? [
          el("div", { class: "card", style: { padding: "10px", marginTop: "8px" } }, [
            el("p", { style: { margin: 0 }, html: "<strong>Tự thử:</strong> " + tryIt }),
            el("details", { style: { marginTop: "6px" } }, [
              el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án (hãy dự đoán trước)" }),
              el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: tryAnswer }),
            ]),
          ]),
        ]
      : []),
  ]);
}

// State table built from a simulate() history. bits[k] = D_in at pulse k + 1.
function stateTable(history, bits, notes) {
  const n = history[0].length;
  const head = el("tr", {}, [
    el("th", { style: tdS, text: "Sau xung" }),
    el("th", { style: tdS, html: DIN }),
    ...history[0].map((_, i) => el("th", { style: tdS, html: Q(i) + (i === n - 1 ? " = SO" : "") })),
    ...(notes.length ? [el("th", { style: { ...tdS, textAlign: "left" }, text: "Ghi chú" })] : []),
  ]);
  const rows = history.map((q, k) =>
    el("tr", { style: k === 0 ? { color: COLORS.text2 } : {} }, [
      el("td", { class: "mono", style: tdS, text: k === 0 ? "đầu" : `CK${k}` }),
      el("td", { class: "mono", style: tdS, text: k === 0 ? "–" : String(bits[k - 1]) }),
      ...q.map((v, i) => el("td", { class: "mono", style: { ...tdS, fontWeight: i === n - 1 ? "700" : "400", background: k > 0 && v !== history[k - 1][i] ? COLORS.butter : undefined }, text: String(v) })),
      ...(notes.length ? [el("td", { class: "small", style: { padding: "4px 8px" }, text: notes[k] || "" })] : []),
    ]),
  );
  return el("div", { style: { overflowX: "auto", marginBottom: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", fontSize: "14px" } }, [head, ...rows]),
    notes.length ? el("div", { class: "small text-3", style: { marginTop: "4px" }, html: "Ô tô màu: bit vừa đổi ở xung đó. Cột đậm: " + Q(n - 1) + " = SO." }) : el("div", { class: "small text-3", style: { marginTop: "4px" }, text: "Ô tô màu: bit vừa đổi ở xung đó." }),
  ]);
}

// Timing diagram of a simulate() history (CK, D_in, Q0..Qn-1).
function waveFigure(history, bits) {
  const steps = stepsOf(bits);
  const n = history[0].length;
  const names = { q: Array.from({ length: n }, (_, i) => `Q${sub(i)}`), inputs: [{ name: "D_in", key: "ser" }] };
  const signals = toTimingSignals(history, steps, names);
  return el("div", { style: { marginBottom: "8px" } }, [
    el("div", { class: "small text-2", style: { marginBottom: "4px" }, html: "Giản đồ thời gian. Mỗi khoảng là một chu kỳ CK; " + DIN + " được lấy mẫu tại cạnh lên; mỗi Q đổi ngay sau cạnh." }),
    timingDiagram({ signals, steps: bits.length, mode: "period", edge: "rising", width: 560, showValues: true, labels: bits.map((_, i) => String(i + 1)) }),
  ]);
}

// Static schematic of the SISO chain (HTML boxes). vals = optional Q values to print inside each box.
function chainDiagram({ vals }) {
  const n = 4;
  const box = { border: `2px solid ${COLORS.borderStrong}`, borderRadius: "8px", background: COLORS.surface, padding: "6px 10px", textAlign: "center", minWidth: "88px" };
  const arrow = (txt) => el("div", { style: { padding: "0 6px", textAlign: "center", fontSize: "12px", color: COLORS.text2, whiteSpace: "nowrap" } }, [
    el("div", { html: txt || "" }),
    el("div", { style: { fontSize: "18px", lineHeight: "1" }, text: "→" }),
  ]);
  const stages = [];
  stages.push(el("div", { style: { display: "flex", alignItems: "center" } }, [
    el("div", { class: "mono", style: { padding: "0 4px" }, html: DIN }),
    arrow(""),
  ]));
  for (let i = 0; i < n; i++) {
    stages.push(el("div", { style: { display: "flex", alignItems: "center" } }, [
      el("div", { style: box }, [
        el("div", { style: { fontWeight: "700" }, html: `FF${i} (D)` }),
        el("div", { class: "small mono", html: `D${sb(i)} = ` + (i === 0 ? DIN : Q(i - 1)) }),
        el("div", { class: "mono", style: { fontWeight: "700" }, html: Q(i) + (vals ? " = " + vals[i] : "") }),
      ]),
      i < n - 1 ? arrow("") : arrow("SO = " + Q(n - 1)),
    ]));
  }
  return el("div", { class: "card", style: { overflowX: "auto", padding: "12px" } }, [
    el("div", { style: { display: "flex", alignItems: "center", minWidth: "620px" } }, stages),
    el("div", { class: "small text-2", style: { marginTop: "8px", textAlign: "center" }, html: "Cả 4 FF nhận <strong>CK chung</strong> (cạnh lên). " + ov("PRE") + " và " + ov("CLR") + " nối mức 1. Tín hiệu đi từ trái sang phải: " + DIN + " → " + Q(0) + " → " + Q(1) + " → " + Q(2) + " → " + Q(3) + " = SO." }),
  ]);
}
