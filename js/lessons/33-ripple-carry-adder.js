// Lesson 33: Mạch cộng nhiều bit nối tiếp số nhớ (Ripple-Carry Adder) — C5-L4.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { addBits } from "../utils/arith.js";
import { bitRow } from "../utils/arith-ui.js";
import { rippleAdderWidget, adderBlock } from "../utils/adders.js";
import { drawWire } from "../utils/gates.js";
import { timingDiagram } from "../utils/waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const DELAY_NS = 10; // giả định: mỗi mạch cộng toàn phần trễ 10 ns

export default {
  id: "ripple-carry-adder",
  order: 33,
  title: "Mạch cộng nhiều bit nối tiếp số nhớ",
  subtitle: "Nối các mạch cộng toàn phần thành chuỗi: số nhớ “lan” từ bit thấp lên bit cao.",
  objective:
    "Ghép 4 mạch cộng toàn phần thành mạch cộng 4 bit và ghép hai khối 4 bit thành mạch 8 bit; tính kết quả và số nhớ ở từng tầng; giải thích vì sao số nhớ phải “lan” qua các tầng và vì sao độ trễ tăng theo số bit, bằng bảng và giản đồ thời gian.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu bài học =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Ghép</strong> 4 mạch cộng toàn phần (FA) thành mạch cộng 4 bit, và hai khối 4 bit thành mạch cộng 8 bit." }),
        el("li", { html: "<strong>Tính</strong> bit tổng S<sub>i</sub> và số nhớ ra C<sub>i</sub> ở từng tầng cho một phép cộng cụ thể." }),
        el("li", { html: "<strong>Giải thích</strong> vì sao tầng cao phải chờ số nhớ của tầng thấp (hiện tượng “ripple”)." }),
        el("li", { html: "<strong>Đọc</strong> giản đồ thời gian và <strong>ước lượng</strong> độ trễ của mạch n bit." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Cộng hai số 8 bit: máy tính làm thế nào?",
      p(
        "Ở các bài trước, bạn đã có một “khối cột” rất nhỏ: <strong>mạch cộng toàn phần</strong> (Full Adder, viết tắt FA). Nó cộng đúng <em>một cột</em>: nhận hai bit dữ liệu X, Y và số nhớ vào C<sub>I</sub>, rồi cho ra bit tổng S và số nhớ ra C<sub>O</sub>. Nhưng máy tính phải cộng các số 8 bit, 32 bit, thậm chí 64 bit. Một FA thì không đủ. Vậy làm sao?",
      ),
      p("Hãy nghĩ tới <strong>một nhóm bạn cộng tay một phép cộng dài</strong>:"),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("ul", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Mỗi bạn phụ trách <strong>đúng một cột</strong>, đứng thành hàng ngang." }),
          el("li", { html: "Bạn ở cột phải nhất cộng xong, viết kết quả của mình, rồi <strong>chuyền một mẩu giấy ghi số nhớ</strong> cho bạn bên trái." }),
          el("li", { html: "Bạn bên trái <em>chưa thể</em> chốt kết quả nếu chưa nhận mẩu giấy đó." }),
        ]),
      ]),
      p(
        "Mạch cộng nhiều bit làm đúng như vậy: <strong>xếp nhiều FA cạnh nhau, mỗi FA lo một cột, số nhớ chạy từ FA này sang FA bên cạnh</strong>.",
      ),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chỗ phép ví von khác thực tế: " }),
        el("span", { html: "trong mạch thật không có ai “chuyền giấy”. Số nhớ là một <strong>tín hiệu điện</strong> chạy trên dây; nhưng chuyện “chờ nhận số nhớ rồi mới chốt kết quả” thì đúng y như vậy, và ta sẽ thấy nó ảnh hưởng tới tốc độ thế nào." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> cộng số dài = nhiều FA, mỗi FA một cột, số nhớ truyền từ cột thấp sang cột cao." }),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: chuỗi FA nối tiếp số nhớ",
      el("h3", { text: "Mạch cộng 4 bit từ bốn FA" }),
      p(
        "Để cộng hai số 4 bit X = X₃X₂X₁X₀ và Y = Y₃Y₂Y₁Y₀, ta dùng bốn FA, đánh số <strong>từ 0</strong> theo vị trí cột: FA₀ lo cột 0 (bit thấp nhất, bên phải), FA₃ lo cột 3 (bit cao nhất, bên trái). Sơ đồ vẽ bit cao bên trái cho giống cách ta viết số:",
      ),
      chainDiagram(),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Tầng i</strong> (tức FA<sub>i</sub>) nhận X<sub>i</sub>, Y<sub>i</sub> và số nhớ từ tầng i − 1 đưa sang. Nó cho ra bit tổng S<sub>i</sub> và số nhớ ra.", }),
        el("li", { html: "<strong>Ký hiệu C<sub>i</sub></strong> (chữ C, chỉ số i): là <em>số nhớ ra của tầng i</em>. Vậy C₀ ra từ cột 0, C₁ ra từ cột 1, … và <strong>C₃ là số nhớ cuối</strong> của mạch 4 bit." }),
        el("li", { html: "<strong>Quy tắc nối:</strong> C<sub>O</sub> của tầng i nối vào C<sub>I</sub> của tầng i + 1. Tức là số nhớ ra của tầng này chính là số nhớ vào của tầng kế bên trái." }),
        el("li", { html: "<strong>Tầng 0 thì sao?</strong> Chưa có cột nào bên phải nó, nên chưa có số nhớ nào cả. Ta nối C<sub>I</sub> của FA₀ xuống <strong>GND</strong> (mức 0). Vì C<sub>I</sub> = 0 nên FA₀ chỉ còn cộng hai bit X₀, Y₀, đúng việc của mạch cộng bán phần; nhiều thiết kế thay luôn FA₀ bằng một HA cho tiết kiệm." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hai cách nhìn một số nhớ: " }),
        el("span", { html: "số nhớ <em>ra</em> của tầng i (C<sub>i</sub>) cũng là số nhớ <em>vào</em> của tầng i + 1. Khi cộng tay, hàng “nhớ vào cột” ghi trên đầu từng cột chính là hàng C<sub>i</sub> dịch sang trái một cột: nhớ vào cột i = C<sub>i−1</sub>, và nhớ vào cột 0 = C<sub>I</sub> = 0." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> n FA nối chuỗi, C<sub>O</sub> tầng i → C<sub>I</sub> tầng i + 1, C<sub>I</sub> của tầng 0 nối 0." }),
      chainExample(),

      el("h3", { text: "Ghép hai khối 4 bit thành mạch 8 bit" }),
      p(
        "Cả chuỗi 4 FA ở trên có thể coi là <strong>một hộp</strong> “Cộng 4 bit” với ngõ vào số nhớ C<sub>I</sub> (ở tầng 0) và ngõ ra số nhớ C<sub>O</sub> (là C₃). Đã có hộp này thì làm tiếp rất dễ: dùng hai hộp, <strong>C<sub>O</sub> của khối thấp nối vào C<sub>I</sub> của khối cao</strong>.",
      ),
      blockDiagram(),
      el("ul", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "Khối thấp cộng bit 3…0, C<sub>I</sub> của nó nối 0." }),
        el("li", { html: "Khối cao cộng bit 7…4, và nhận số nhớ cuối của khối thấp (C₃) làm C<sub>I</sub>." }),
        el("li", { html: "Kết quả đọc từ bit cao đến bit thấp: S₇…S₄ (khối cao) rồi S₃…S₀ (khối thấp). Số nhớ cuối của cả mạch là C₇ (C<sub>O</sub> của khối cao)." }),
      ]),
      p("Không có gì mới ở đây: ghép khối cũng là ghép chuỗi FA, chỉ là nhìn ở mức “hộp” thay vì từng FA. Cách này dùng được cho 16 bit, 32 bit… bằng cách nối thêm khối."),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> mỗi khối có C<sub>I</sub> và C<sub>O</sub>, nên các khối nối được với nhau như các FA." }),
      blockExample(),

      el("h3", { text: "Vì sao gọi là “ripple” và nó chậm ở đâu?" }),
      p(
        "<strong>Mạch cộng nối tiếp số nhớ (Ripple-Carry Adder)</strong> có tên như vậy vì số nhớ <em>gợn</em> (ripple) từ tầng thấp lên tầng cao, giống gợn sóng lan trên mặt nước. Hệ quả: <strong>bit tổng của tầng cao chỉ đúng sau khi số nhớ đã đi qua mọi tầng thấp hơn</strong>.",
      ),
      p(
        "Mỗi FA cần một khoảng thời gian ngắn để các cổng bên trong đổi mức và cho kết quả mới. Khoảng thời gian đó gọi là <strong>độ trễ lan truyền (propagation delay)</strong>. Để dễ tính, ta <strong>giả định</strong> mỗi FA trễ <strong>10 ns</strong> (1 ns = một phần tỉ giây) cho cả S lẫn số nhớ ra. Đây là con số minh họa, không phải số đo của một IC cụ thể.",
      ),
      p("Trường hợp xấu nhất là số nhớ phải chạy qua <em>tất cả</em> các tầng, nên mạch n bit cần khoảng n × 10 ns:"),
      el("div", { class: "card", style: { overflowX: "auto" } }, [
        el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
          el("thead", {}, [el("tr", {}, ["Số bit n", "Số FA", "Trễ xấu nhất (n × 10 ns)"].map((h) => el("th", { text: h })))]),
          el("tbody", {}, [[4, 4, "40 ns"], [8, 8, "80 ns"], [32, 32, "320 ns"]].map((r) =>
            el("tr", {}, r.map((c) => el("td", { class: "mono", style: { textAlign: "center" }, text: String(c) }))))),
        ]),
      ]),
      delayExample(),
      el("div", { class: "card card-soft-sky", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Ví dụ thực tế: IC cộng 4 bit ghép thành bộ cộng 8 bit trong máy tính nhỏ" }),
        el("ul", { style: { lineHeight: "1.8", margin: "6px 0 0", paddingLeft: "20px" } }, [
          el("li", { html: "Các IC cộng 4 bit như 74LS83 hay 74LS283 có ngõ nhận số nhớ vào và ngõ cho số nhớ ra. Trong một máy tính 8 bit tự lắp từ IC rời, người ta dùng <strong>hai IC</strong> cho phần cộng của ALU: IC thấp lo bit 3…0, IC cao lo bit 7…4." }),
          el("li", { html: "Dây nối quan trọng nhất là số nhớ ra của IC thấp, đi vào số nhớ vào của IC cao. <strong>Nếu thiếu dây này:</strong> 5Ah + 3Ch cho <span class='mono'>1000 0110</span> = 86h = 134 thay vì 96h = 150, vì nửa cao quên cộng 1." }),
          el("li", { html: "<strong>Xung nhịp</strong> (clock) là tín hiệu đều đặn báo cho mạch lúc nào được lấy kết quả. Chu kỳ nhịp phải dài hơn thời gian số nhớ lan qua bộ cộng. Với giả định 10 ns mỗi FA, bộ cộng 32 bit ripple-carry cần 320 ns, tức nhịp không thể nhanh hơn khoảng 3 MHz nếu bộ cộng là phần chậm nhất." }),
          el("li", { html: "Vì vậy CPU nhanh không dùng ripple-carry thuần túy cho số dài (xem phần nhớ nhìn trước ngay bên dưới)." }),
        ]),
        el("p", { class: "small text-2", style: { margin: "8px 0 0" }, html: "<strong>Hãy thử:</strong> ở phần “Mạch 8 bit từ hai khối 4 bit” (Minh họa 1), giữ nguyên 5Ah + 3Ch và để ý số nhớ C₃ chạy sang khối cao. Rồi ở Minh họa 2, bấm “Chạy đến hết” để thấy phải chờ 40 ns mới ổn định." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Còn cách nào nhanh hơn? " }),
        el("span", { html: "Có. Mạch <em>nhớ nhìn trước</em> (carry look-ahead) tính trước số nhớ của các tầng cao thay vì chờ. Nó nằm ngoài phạm vi bài này; bạn chỉ cần biết ripple-carry là cách đơn giản nhất, đổi lại phải chờ lâu khi số bit lớn. Trong thực tế, 74LS83 và 74LS283 là các IC cộng 4 bit (bên trong dùng nhớ nhìn trước). Khi ghép nhiều IC để cộng số dài hơn, số nhớ giữa các IC vẫn lan nối tiếp như ripple-carry (bạn có thể tra datasheet để xem)." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> ripple-carry đơn giản, nhưng trễ tăng tuyến tính theo số bit vì số nhớ phải đi lần lượt qua từng tầng." }),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      p(
        "Ta đi qua từng tầng từ phải sang trái, đúng thứ tự số nhớ lan. <strong>Vì sao cách làm này hợp lệ?</strong> Mỗi tầng chỉ là một FA, và FA luôn tuân theo bảng chân trị đã học: S = 1 khi số bit 1 trong ba ngõ vào là lẻ, C<sub>O</sub> = 1 khi có ít nhất hai bit 1.",
      ),

      el("h3", { html: "Ví dụ 1: 1011 + 0110 (11 + 6), C<sub>I</sub> = 0" }),
      p("<span class='small text-2'>Đầu vào: X = 1011, Y = 0110, số nhớ vào tầng 0 là 0 (nối GND).</span>"),
      stageSteps("1011", "0110", 4),
      stageTable("1011", "0110", 4),
      p("Đọc kết quả: S₃S₂S₁S₀ = <span class='mono'>0001</span>, nhưng tầng 3 còn cho C₃ = 1. Ghép lại: <span class='mono'>1 0001</span> = 16 + 1 = <strong>17</strong>. Kiểm tra thập phân: 11 + 6 = 17 ✔. Đây là phép cộng bị tràn 4 bit đã gặp ở bài cộng nhị phân; trong mạch, “bit thứ 5” chính là C₃."),
      tryIt(
        "Tự thử: dùng bảng tầng để cộng <span class='mono'>0111 + 0101</span> (7 + 5). Dự đoán S₃S₂S₁S₀ và C₃ trước khi mở đáp án.",
        "Tầng 0: 1 + 1 + 0 = 10₂ ⇒ S₀ = 0, C₀ = 1. Tầng 1: 1 + 0 + 1 = 10₂ ⇒ S₁ = 0, C₁ = 1. Tầng 2: 1 + 1 + 1 = 11₂ ⇒ S₂ = 1, C₂ = 1. Tầng 3: 0 + 0 + 1 = 01₂ ⇒ S₃ = 1, C₃ = 0. Kết quả <span class='mono'>1100</span> = 12 ✔ (7 + 5), không tràn. Hàng nhớ ra C₃C₂C₁C₀ = 0111.",
      ),

      el("h3", { text: "Ví dụ 2: hai cách ghi hàng số nhớ (0101 + 0011 = 5 + 3)" }),
      p("Cùng một phép cộng có thể ghi số nhớ theo hai cách. Bảng dưới đặt cạnh nhau để bạn không nhầm:"),
      carryRowsTable("0101", "0011", 4),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Nhớ ra C<sub>i</sub></strong> = 0 1 1 1 (C₃C₂C₁C₀): số nhớ mà tầng i <em>đẩy sang</em> trái." }),
        el("li", { html: "<strong>Nhớ vào cột</strong> = 1 1 1 0 (cột 3, 2, 1, 0): số nhớ mà cột đó <em>nhận từ</em> bên phải. Cột 0 nhận C<sub>I</sub> = 0." }),
        el("li", { html: "Hai hàng lệch nhau đúng một cột: nhớ vào cột i = C<sub>i−1</sub>." }),
      ]),
      p("Kết quả S₃S₂S₁S₀ = <span class='mono'>1000</span> = 8 ✔ (5 + 3). Số nhớ cuối C₃ = 0."),

      el("h3", { text: "Ví dụ 3: 8 bit từ hai khối 4 bit (5Ah + 3Ch = 90 + 60)" }),
      p("Viết gọn bằng số thập lục phân: <span class='mono'>5Ah</span> = 0101 1010 và <span class='mono'>3Ch</span> = 0011 1100 (hậu tố “h” báo đây là số hex). Ta cộng hai khối lần lượt:"),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Khối thấp</strong> (bit 3…0): 1010 + 1100, C<sub>I</sub> = 0. Kết quả 5 bit <span class='mono'>1 0110</span> ⇒ S₃…S₀ = <span class='mono'>0110</span>, số nhớ ra C₃ = <strong>1</strong>." }),
        el("li", { html: "Số nhớ đó <strong>đi vào C<sub>I</sub> của khối cao</strong> (vì ta nối C<sub>O</sub> khối thấp với C<sub>I</sub> khối cao)." }),
        el("li", { html: "<strong>Khối cao</strong> (bit 7…4): 0101 + 0011 + 1 = <span class='mono'>1001</span>, số nhớ ra C₇ = <strong>0</strong>." }),
        el("li", { html: "Ghép: S₇…S₀ = <span class='mono'>1001 0110</span> = 96h = 9 × 16 + 6 = <strong>150</strong> ✔ (90 + 60)." }),
      ]),
      p("Các số nhớ ra của 8 tầng: C₇C₆C₅C₄C₃C₂C₁C₀ = <span class='mono'>0111 1000</span>. Nếu bạn cộng tay cả 8 bit một lèo cũng được đúng kết quả này: hai cách chỉ là hai cách chia nhỏ cùng một việc."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Sai lầm hay gặp: " }),
        el("span", { html: "quên đưa số nhớ C₃ của khối thấp sang khối cao. Nếu khối cao tính 0101 + 0011 mà bỏ số nhớ, bạn được 1000 (sai) thay vì 1001." }),
      ]),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> luôn làm từ tầng thấp lên tầng cao, mang số nhớ ra của tầng này thành số nhớ vào của tầng sau." }),
    ),
  );

  // ===== 5. Minh họa 1: ghép tầng =====
  container.appendChild(
    section(
      "Minh họa 1: tự cộng bằng mạch 4 bit và 8 bit",
      p("<strong>Mạch 4 bit.</strong> Hãy <em>tự tính trước</em> kết quả bằng bảng tầng, rồi bấm các ngõ vào để kiểm tra. Số nhớ chạy từ phải sang trái qua từng khối; dây nào mang mức 1 thì đổi màu."),
      rippleAdderWidget(4),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "8px" } }, [
        el("strong", { text: "Gợi ý thử nghiệm" }),
        el("ol", { style: { lineHeight: "1.9", margin: "6px 0 0" } }, [
          el("li", { html: "Đặt X = 1011, Y = 0110, C<sub>I</sub> = 0. Dự đoán S và C₃, rồi đối chiếu với Ví dụ 1." }),
          el("li", { html: "Đặt X = 1111, Y = 0000 rồi bấm C<sub>I</sub> thành 1. Số nhớ vào ở tầng 0 làm <em>mọi</em> tầng thay đổi. Vì sao?" }),
          el("li", { html: "Tìm một phép cộng mà C₀, C₁, C₂ đều bằng 0 nhưng X, Y khác 0000." }),
        ]),
      ]),
      el("h3", { text: "Mạch 8 bit từ hai khối 4 bit" }),
      p("Bấm các bit của X và Y (8 bit). Phần dưới cho thấy khối thấp tính trước, rồi <strong>số nhớ C₃ đi sang khối cao</strong>. Thử bật bit sao cho khối thấp bị tràn và xem khối cao đổi kết quả thế nào."),
      cascade8Widget(),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> kết quả khối cao phụ thuộc vào số nhớ từ khối thấp; chỉ khi khối thấp tính xong thì khối cao mới biết mình phải cộng thêm 0 hay 1." }),
    ),
  );

  // ===== 6. Minh họa 2: độ trễ =====
  container.appendChild(
    section(
      "Minh họa 2: số nhớ lan truyền theo thời gian",
      p(
        "Ta xem điều gì xảy ra <em>theo thời gian</em> khi ngõ vào đổi. Bắt đầu từ <span class='mono'>0000 + 0000</span> (mọi ngõ ra đều 0). Rồi ngõ vào <strong>đổi cùng lúc</strong> thành <span class='mono'>1111 + 0001</span>. Nhớ rằng ta giả định mỗi FA trễ 10 ns.",
      ),
      p("Lúc ngõ vào vừa đổi (t = 0), mỗi FA <em>chưa kịp tính</em> nên ngõ ra vẫn là giá trị cũ. Sau 10 ns, mỗi FA đã tính lại, nhưng nó dùng số nhớ vào mà nó đang nhìn thấy lúc đó."),
      predictCarry(),
      p("Bây giờ tự kiểm chứng. Bấm “+10 ns” để cho thời gian chạy từng bước. Bạn cũng có thể đổi X và Y (mạch luôn bắt đầu từ 0000 + 0000):"),
      delayStepWidget(),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Chú ý các kết quả “tạm sai”: " }),
        el("span", { html: "ở 10 ns, 20 ns, 30 ns mạch đang cho 1110, 1100, 1000. Chúng không phải tổng cần tìm (đáp số đúng là 1 0000 = 16). Nếu thiết bị đọc kết quả quá sớm, nó sẽ lấy một giá trị sai. Vì vậy phải <strong>đợi đủ thời gian trễ</strong> trước khi dùng kết quả." }),
      ]),
      p("<strong>Thử tự do:</strong> mạch dưới đây tự chạy mô phỏng mỗi khi bạn đổi một ngõ vào. Dấu “?” nghĩa là tầng đó chưa tính xong."),
      rippleAdderWidget(4, { delayDemo: true }),
      el("p", { class: "small text-2", html: "<strong>Tóm ý:</strong> tầng i chỉ chắc chắn đúng sau (i + 1) × 10 ns; cả mạch n bit ổn định sau n × 10 ns trong trường hợp xấu nhất." }),
    ),
  );

  // ===== 7. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        pitfall("❶ Nối số nhớ ngược chiều", "Số nhớ luôn đi từ tầng <strong>thấp lên tầng cao</strong> (phải sang trái trên sơ đồ): C<sub>O</sub> của tầng i vào C<sub>I</sub> của tầng i + 1. Nối từ cao xuống thấp thì tầng 0 không nhận được gì và kết quả sai."),
        pitfall("❷ Quên nối C<sub>I</sub> của tầng 0 xuống 0", "Khi chưa có số nhớ nào thì C<sub>I</sub> phải là 0 chắc chắn (nối GND). Để hở, ngõ vào đó không có mức logic xác định và phép cộng có thể bị cộng thừa 1."),
        pitfall("❸ Đọc kết quả quá sớm", "Ngay sau khi ngõ vào đổi, các ngõ ra chưa đúng. Phải đợi đủ độ trễ (với n bit, khoảng n × độ trễ một FA) rồi mới dùng S và số nhớ cuối."),
        pitfall("❹ Nhầm C<sub>i</sub> là số nhớ <em>vào</em> tầng i", "Trong bài này C<sub>i</sub> là số nhớ <em>ra</em> của tầng i. Số nhớ vào tầng i là C<sub>i−1</sub> (riêng tầng 0 là C<sub>I</sub>). Nhầm chỗ này làm hàng số nhớ bị lệch một cột."),
      ]),
    ),
  );

  // ===== 8. Quiz =====
  container.appendChild(
    quizSection("ripple-carry-adder", [
      {
        prompt: "Một mạch cộng 8 bit kiểu ripple-carry (không dùng mạch cộng bán phần ở tầng 0) cần bao nhiêu mạch cộng toàn phần?",
        options: [{ label: "4" }, { label: "8" }, { label: "16" }, { label: "7" }],
        answer: 1,
        hint: "Mỗi cột cần đúng một FA.",
        explanation: "8 bit có 8 cột, mỗi cột một FA, nên cần 8 FA. Hai khối 4 bit cũng có 4 + 4 = 8 FA bên trong.",
      },
      {
        prompt: "Ngõ vào số nhớ C<sub>I</sub> của tầng 0 phải được nối tới đâu?",
        options: [{ label: "V<sub>CC</sub> (mức 1)" }, { label: "GND (mức 0)" }, { label: "C<sub>O</sub> của tầng cao nhất" }, { label: "Để hở" }],
        answer: 1,
        hint: "Khi bắt đầu cộng, đã có số nhớ nào chưa?",
        explanation: "Chưa có cột nào bên phải để đưa số nhớ sang, nên C<sub>I</sub> = 0, tức nối GND.",
      },
      {
        prompt: "Muốn ghép hai khối cộng 4 bit thành mạch 8 bit, ta nối như thế nào?",
        options: [
          { label: "C<sub>O</sub> của khối thấp vào C<sub>I</sub> của khối cao" },
          { label: "C<sub>O</sub> của khối cao vào C<sub>I</sub> của khối thấp" },
          { label: "Nối hai ngõ C<sub>I</sub> với nhau" },
          { label: "Nối S₃ của khối thấp vào C<sub>I</sub> của khối cao" },
        ],
        answer: 0,
        hint: "Số nhớ đi từ bit thấp lên bit cao.",
        explanation: "Số nhớ cuối của khối thấp (C₃) là số nhớ mà bit 4 phải cộng thêm, nên đi vào C<sub>I</sub> của khối cao. S₃ là bit tổng, không phải số nhớ.",
      },
      {
        prompt: "Giả sử mỗi FA trễ 10 ns. Trong trường hợp xấu nhất, mạch cộng 16 bit kiểu ripple-carry cần bao lâu để ngõ ra ổn định?",
        options: [{ label: "10 ns" }, { label: "16 ns" }, { label: "160 ns" }, { label: "40 ns" }],
        answer: 2,
        hint: "Số nhớ phải đi qua lần lượt từng tầng.",
        explanation: "16 tầng × 10 ns = 160 ns. Độ trễ tăng tuyến tính theo số bit.",
      },
      {
        prompt: "Trong chuỗi các FA, ký hiệu C₂ chỉ đại lượng nào?",
        options: [
          { label: "Số nhớ vào của tầng 2" },
          { label: "Số nhớ ra của tầng 2" },
          { label: "Bit tổng của tầng 2" },
          { label: "Số nhớ cuối của mạch 4 bit" },
        ],
        answer: 1,
        hint: "Trong bài này, C có chỉ số i là số nhớ ra của tầng i.",
        explanation: "C₂ ra từ FA₂ và là số nhớ vào của FA₃. Số nhớ cuối của mạch 4 bit là C₃; bit tổng của tầng 2 là S₂.",
      },
    ]),
  );

  // ===== 9. Bài tập tự luyện =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Dùng bảng tầng để tính <span class='mono'>0110 + 0111</span> (6 + 7) với C<sub>I</sub> = 0. Ghi S₃S₂S₁S₀, C₃ và hàng nhớ ra C₃C₂C₁C₀.",
        ["Làm từ tầng 0. Mỗi tầng cộng X<sub>i</sub> + Y<sub>i</sub> + số nhớ vào rồi đổi tổng sang nhị phân 2 chữ số.", "Số nhớ vào của tầng 1 là C₀, của tầng 2 là C₁, v.v."],
        "Tầng 0: 0 + 1 + 0 = 1 ⇒ S₀ = 1, C₀ = 0. Tầng 1: 1 + 1 + 0 = 10 ⇒ S₁ = 0, C₁ = 1. Tầng 2: 1 + 1 + 1 = 11 ⇒ S₂ = 1, C₂ = 1. Tầng 3: 0 + 0 + 1 = 1 ⇒ S₃ = 1, C₃ = 0. Kết quả S₃S₂S₁S₀ = <span class='mono'>1101</span> = 13 ✔ (6 + 7), C₃ = 0, hàng nhớ ra C₃C₂C₁C₀ = <span class='mono'>0110</span>.",
      ),
      exercise(
        "Bài 2 (vận dụng, ghép khối)",
        "Cộng 8 bit <span class='mono'>6Bh + 2Eh</span> bằng hai khối 4 bit. Ghi kết quả của từng khối, số nhớ đi qua dây nối, và đổi kết quả sang thập phân để kiểm tra.",
        ["Đổi sang nhị phân: 6Bh = 0110 1011, 2Eh = 0010 1110.", "Tính khối thấp trước (1011 + 1110). Số nhớ ra của nó là C<sub>I</sub> của khối cao."],
        "Khối thấp: 1011 + 1110 = 1 1001 ⇒ S₃…S₀ = 1001, C₃ = 1. Khối cao: 0110 + 0010 + 1 = 1001, C₇ = 0. Kết quả <span class='mono'>1001 1001</span> = 99h = 153. Kiểm tra: 107 + 46 = 153 ✔.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "Tìm một cặp số 4 bit sao cho số nhớ <strong>lan qua đủ cả 4 tầng</strong> (C₀ = C₁ = C₂ = C₃ = 1) khi C<sub>I</sub> = 0.",
        ["Muốn C₀ = 1 thì X₀ và Y₀ phải thế nào?", "Sau đó, mỗi tầng kế tiếp chỉ cần thêm một bit 1 nữa (ngoài số nhớ vào) là tạo được số nhớ ra."],
        "Ví dụ <span class='mono'>1111 + 0001</span>: tầng 0 có 1 + 1 ⇒ C₀ = 1; các tầng sau có 1 + 0 + 1 ⇒ đều nhớ 1. Một cặp khác: <span class='mono'>0111 + 1001</span> (tầng 3: 0 + 1 + 1 cũng nhớ 1). Đây chính là trường hợp chậm nhất của mạch.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao mạch này được gọi là “ripple” (gợn sóng)? Điều đó ảnh hưởng gì tới tốc độ khi số bit tăng lên 64? Với giả định mỗi FA trễ 10 ns, so sánh mạch 64 bit với mạch 4 bit.",
        ["Tầng 3 có biết ngay số nhớ của nó không, hay phải chờ gì đó?", "Thời gian trễ tỉ lệ với đại lượng nào?"],
        "Mỗi tầng phải chờ số nhớ của tầng bên phải, nên số nhớ lan dần từ tầng thấp lên tầng cao như gợn sóng. Trường hợp xấu nhất số nhớ đi qua mọi tầng, nên độ trễ tỉ lệ thuận với số bit. Mạch 64 bit trễ 64 × 10 = 640 ns, chậm gấp 640 ÷ 40 = 16 lần mạch 4 bit (40 ns).",
      ),
    ),
  );

  // ===== 10. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch cộng n bit = <strong>n mạch cộng toàn phần nối chuỗi</strong>: C<sub>O</sub> của tầng i vào C<sub>I</sub> của tầng i + 1.",
        "C<sub>I</sub> của tầng 0 nối <strong>GND (= 0)</strong>. C<sub>i</sub> là số nhớ <em>ra</em> của tầng i; C<sub>n−1</sub> là số nhớ cuối (báo tràn không dấu).",
        "Các khối 4 bit ghép được thành 8 bit bằng cách nối <strong>C<sub>O</sub> khối thấp → C<sub>I</sub> khối cao</strong>.",
        "Ripple-carry: số nhớ lan lần lượt qua từng tầng, nên kết quả chỉ đúng sau khi số nhớ đi hết, và <strong>độ trễ tỉ lệ với số bit</strong> (giả định 10 ns mỗi FA thì n bit khoảng n × 10 ns).",
        "Ứng dụng thực tế: ALU 8 bit ghép từ hai IC cộng 4 bit nối số nhớ; chuỗi số nhớ dài còn giới hạn tần số xung nhịp của bộ cộng.",
        "Bài tiếp theo: mới chỉ cộng số <em>không dấu</em>. Nếu muốn biểu diễn cả <strong>số âm</strong> bằng các bit này thì sao? Ta sẽ học dấu-độ lớn, bù 1 và bù 2.",
      ]),
    ),
  );
}

function pitfall(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

// ============================================================================
// SVG helpers (static block diagrams)
// ============================================================================
function svgTxt(svg, x, y, str, o = {}) {
  const t = document.createElementNS(SVG_NS, "text");
  t.setAttribute("x", x);
  t.setAttribute("y", y);
  t.setAttribute("font-size", o.size || "12");
  t.setAttribute("font-family", o.mono ? "monospace" : "Inter");
  t.setAttribute("fill", o.fill || COLORS.text2);
  t.setAttribute("text-anchor", o.anchor || "middle");
  if (o.weight) t.setAttribute("font-weight", o.weight);
  t.style.pointerEvents = "none";
  t.textContent = str;
  svg.appendChild(t);
  return t;
}

function makeSvg(w, h) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.style.width = w + "px";
  svg.style.maxWidth = "none";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  return svg;
}

function scrollCard(svg, caption) {
  return el("div", { class: "card", style: { padding: "12px" } }, [
    el("div", { style: { overflowX: "auto", paddingBottom: "4px" } }, [svg]),
    caption ? el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, html: caption }) : null,
  ]);
}

const wire = (svg, pts) => drawWire(svg, pts, null, { width: 2.5 });

// Four FA blocks, bit 3 on the left. Block i has C_O on its left tip and C_I on its right tip.
function chainDiagram() {
  const n = 4, BW = 96, BH = 64, PITCH = 140, LEFT = 110, BY = 90, topY = 26;
  const W = LEFT + (n - 1) * PITCH + BW + 130, H = BY + BH + 16 + 56;
  const svg = makeSvg(W, H);
  const bx = (i) => LEFT + (n - 1 - i) * PITCH;
  for (let i = 0; i < n; i++) {
    const blk = adderBlock(svg, bx(i), BY, {
      title: "FA" + sub(i),
      inputs: ["X", "Y", { label: "C_I", side: "right" }],
      outputs: ["S", { label: "C_O", side: "left" }],
      w: BW, h: BH,
    });
    for (const pin of ["X", "Y"]) {
      const pt = blk.pins[pin];
      wire(svg, [{ x: pt.x, y: topY + 4 }, pt]);
      svgTxt(svg, pt.x, topY - 2, pin + sub(i), { size: "12", weight: "600" });
    }
    const s = blk.pins.S;
    wire(svg, [s, { x: s.x, y: s.y + 26 }]);
    svgTxt(svg, s.x, s.y + 42, "S" + sub(i), { size: "12", weight: "600" });
    const co = blk.pins.C_O;
    if (i < n - 1) {
      wire(svg, [co, { x: bx(i + 1) + BW + 16, y: co.y }]);
    } else {
      wire(svg, [co, { x: co.x - 36, y: co.y }]);
      svgTxt(svg, co.x - 44, co.y + 4, "C" + sub(i), { size: "13", weight: "700", anchor: "end", fill: COLORS.text });
    }
    // small caption for the carry between blocks
    if (i < n - 1) svgTxt(svg, co.x - 6, co.y - 8, "C" + sub(i), { size: "11", fill: COLORS.peachDeep, weight: "700" });
  }
  const ci0 = { x: bx(0) + BW + 16, y: BY + BH / 2 };
  wire(svg, [ci0, { x: ci0.x + 40, y: ci0.y }]);
  svgTxt(svg, ci0.x + 46, ci0.y + 4, "0 (GND)", { size: "12", anchor: "start", weight: "700", fill: COLORS.text });
  return scrollCard(svg, "Số nhớ đi từ phải sang trái: C₀ là số nhớ ra của FA₀ và cũng là số nhớ vào của FA₁, rồi tiếp tục như vậy.");
}

// Two 4-bit blocks: low block on the right, C_O of low block -> C_I of high block.
function blockDiagram() {
  const BW = 170, BH = 70, BY = 90, topY = 26;
  const hiX = 110, loX = hiX + BW + 80;
  const W = loX + BW + 140, H = BY + BH + 16 + 56;
  const svg = makeSvg(W, H);
  const mk = (x, title, top, bot) => adderBlock(svg, x, BY, {
    title,
    inputs: ["X", "Y", { label: "C_I", side: "right" }],
    outputs: ["S", { label: "C_O", side: "left" }],
    w: BW, h: BH,
  });
  const hi = mk(hiX, "4 bit cao", "7–4", "7–4");
  const lo = mk(loX, "4 bit thấp", "3–0", "3–0");
  for (const [blk, a, b] of [[hi, "X₇…X₄", "Y₇…Y₄"], [lo, "X₃…X₀", "Y₃…Y₀"]]) {
    const names = Object.keys(blk.pins);
    const xin = blk.pins[names[0]], yin = blk.pins[names[1]];
    wire(svg, [{ x: xin.x, y: topY + 4 }, xin]);
    wire(svg, [{ x: yin.x, y: topY + 4 }, yin]);
    svgTxt(svg, xin.x, topY - 2, a, { size: "12", weight: "600" });
    svgTxt(svg, yin.x, topY - 2, b, { size: "12", weight: "600" });
  }
  const sOut = (blk, name) => {
    const s = Object.values(blk.pins).find((pt) => pt.side === "bottom");
    wire(svg, [s, { x: s.x, y: s.y + 26 }]);
    svgTxt(svg, s.x, s.y + 42, name, { size: "12", weight: "600" });
  };
  sOut(hi, "S₇…S₄");
  sOut(lo, "S₃…S₀");
  // carry between blocks: low C_O (left tip) -> high C_I (right tip)
  const loCO = lo.pins.C_O, hiCI = hi.pins.C_I;
  wire(svg, [loCO, hiCI]);
  svgTxt(svg, (loCO.x + hiCI.x) / 2, loCO.y - 8, "C₃", { size: "12", weight: "700", fill: COLORS.peachDeep });
  // ends
  const hiCO = hi.pins.C_O;
  wire(svg, [hiCO, { x: hiCO.x - 36, y: hiCO.y }]);
  svgTxt(svg, hiCO.x - 44, hiCO.y + 4, "C₇", { size: "13", weight: "700", anchor: "end", fill: COLORS.text });
  const loCI = lo.pins.C_I;
  wire(svg, [loCI, { x: loCI.x + 40, y: loCI.y }]);
  svgTxt(svg, loCI.x + 46, loCI.y + 4, "0 (GND)", { size: "12", anchor: "start", weight: "700", fill: COLORS.text });
  return scrollCard(svg, "Mạch 8 bit từ hai khối 4 bit: C<sub>O</sub> của khối thấp (C₃) đi vào C<sub>I</sub> của khối cao.");
}

// ============================================================================
// Worked-example helpers (all numbers computed by addBits, never typed by hand)
// ============================================================================
const bitOfStr = (s, n, i) => Number(s.replace(/\s/g, "").padStart(n, "0")[n - 1 - i]);

function stageRows(a, b, n, cin = 0) {
  const r = addBits(a, b, n, cin);
  const rows = [];
  for (let i = 0; i < n; i++) {
    rows.push({
      i,
      x: bitOfStr(a, n, i),
      y: bitOfStr(b, n, i),
      cin: r.carryIn[i],
      s: Number(r.bits[n - 1 - i]),
      co: r.carries[i],
    });
  }
  return { r, rows };
}

// Ordered list: one line per stage with the arithmetic spelled out.
function stageSteps(a, b, n, cin = 0) {
  const { rows } = stageRows(a, b, n, cin);
  return el("ol", { start: 0, style: { lineHeight: "1.9" } }, rows.map((q) => {
    const tot = q.x + q.y + q.cin;
    const two = String(q.co) + String(q.s);
    const from = q.i === 0 ? "C<sub>I</sub>" : "C" + sub(q.i - 1);
    return el("li", {
      html: `<strong>Tầng ${q.i}:</strong> X${sub(q.i)} + Y${sub(q.i)} + ${from} = ${q.x} + ${q.y} + ${q.cin} = ${tot} = ${two}<sub>2</sub> ⇒ ` +
        `S${sub(q.i)} = <strong>${q.s}</strong>, C${sub(q.i)} = <strong>${q.co}</strong>` +
        (q.i < rows.length - 1 ? ` (đưa sang tầng ${q.i + 1})` : " (số nhớ cuối)"),
    });
  }));
}

function stageTable(a, b, n, cin = 0) {
  const { rows } = stageRows(a, b, n, cin);
  const H = ["Tầng", "X<sub>i</sub>", "Y<sub>i</sub>", "Nhớ vào", "S<sub>i</sub>", "C<sub>i</sub> (nhớ ra)"];
  const cell = (v, bold) => el("td", {
    class: "mono",
    style: { textAlign: "center", fontWeight: bold ? "700" : "400", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg },
    text: String(v),
  });
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, H.map((h) => el("th", { html: h })))]),
      el("tbody", {}, rows.map((q) => el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: String(q.i) }),
        cell(q.x), cell(q.y), cell(q.cin), cell(q.s, true), cell(q.co, true),
      ]))),
    ]),
  ]);
}

// Textbook-style rows (columns n-1 .. 0): the two operands, "nhớ vào cột", "nhớ ra C_i" and the sum.
function carryRowsTable(a, b, n, cin = 0) {
  const { rows } = stageRows(a, b, n, cin);
  const cols = rows.slice().reverse(); // MSB first
  const line = (label, getter, bold) => el("tr", {}, [
    el("th", { style: { textAlign: "left", whiteSpace: "nowrap" }, html: label }),
    ...cols.map((q) => el("td", { class: "mono", style: { textAlign: "center", fontWeight: bold ? "700" : "400" }, text: String(getter(q)) })),
  ]);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Cột" }), ...cols.map((q) => el("th", { text: String(q.i) }))])]),
      el("tbody", {}, [
        line("Nhớ vào cột", (q) => q.cin),
        line("X", (q) => q.x),
        line("Y", (q) => q.y),
        line("Tổng S", (q) => q.s, true),
        line("Nhớ ra C<sub>i</sub>", (q) => q.co),
      ]),
    ]),
  ]);
}

// "Try it yourself" card: predict first, then open the answer.
function tryIt(question, answerHtml) {
  return el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "8px" } }, [
    el("div", { html: question }),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án (hãy dự đoán trước)" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px", lineHeight: "1.8" }, html: answerHtml }),
    ]),
  ]);
}

// ============================================================================
// Worked-example cards (numbers come from addBits / simulateRipple, never typed by hand)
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

// Example for the 4-FA chain: trace the signals through FA0..FA3 for 0010 + 0011.
function chainExample() {
  const a = "0010", b = "0011";
  const { r, rows } = stageRows(a, b, 4);
  const wrongCin = addBits(a, b, 4, 1);
  const steps = rows.map((q) => {
    const tot = q.x + q.y + q.cin;
    const two = String(q.co) + String(q.s);
    const from = q.i === 0 ? "C<sub>I</sub> (nối GND)" : "C" + sub(q.i - 1) + " từ FA" + sub(q.i - 1);
    return [
      `<strong>FA${sub(q.i)}:</strong> X${sub(q.i)} + Y${sub(q.i)} + ${from} = ${q.x} + ${q.y} + ${q.cin} = ${tot} = ${two}<sub>2</sub> ⇒ S${sub(q.i)} = ${q.s}, C${sub(q.i)} = ${q.co}`,
      q.i === 0
        ? "tầng đầu chưa có cột nào bên phải, nên số nhớ vào phải là 0; FA vẫn cộng đúng ba bit vào."
        : `số nhớ vào của FA${sub(q.i)} chính là số nhớ ra của FA${sub(q.i - 1)} (quy tắc nối C<sub>O</sub> tầng i → C<sub>I</sub> tầng i + 1).`,
    ];
  });
  return exampleCard("Ví dụ minh hoạ 1: lần theo tín hiệu qua bốn FA (0010 + 0011)", {
    given: `X = <span class='mono'>${a}</span> (2), Y = <span class='mono'>${b}</span> (3), C<sub>I</sub> của FA₀ nối GND. Hãy cho biết mỗi FA nhận gì và trả ra gì, từ FA₀ đến FA₃. Dự đoán trước khi mở kết quả.`,
    steps,
    result: `S₃S₂S₁S₀ = <span class='mono'>${r.bits}</span> = ${r.sum}, số nhớ cuối C₃ = ${r.cout}. Chỉ có C₁ = 1 (từ cột 1 sang cột 2), các số nhớ khác bằng 0.`,
    check: `Đổi về thập phân: 2 + 3 = 5 và <span class='mono'>${r.bits}</span> = ${r.sum} ✔.`,
    mistake: `nối nhầm C<sub>I</sub> của FA₀ lên V<sub>CC</sub> (mức 1) thì mạch cộng thừa 1: S₃S₂S₁S₀ = <span class='mono'>${wrongCin.bits}</span> = ${wrongCin.sum}, sai (đúng là ${r.sum}). Nếu quên dây C₁ giữa FA₁ và FA₂, FA₂ nhận 0 + 0 + 0 và cho S₂ = 0, kết quả thành <span class='mono'>0001</span> = 1, cũng sai.`,
  });
}

// Example for the two-block 8-bit adder: 0Ah + 0Bh, carry C3 crosses the block boundary.
function blockExample() {
  const x = 0x0a, y = 0x0b;
  const lo = addBits(x & 15, y & 15, 4, 0);
  const hi = addBits(x >> 4, y >> 4, 4, lo.cout);
  const hiNo = addBits(x >> 4, y >> 4, 4, 0);
  const full = parseInt(hi.bits + lo.bits, 2);
  const wrong = parseInt(hiNo.bits + lo.bits, 2);
  return exampleCard("Ví dụ minh hoạ 2: số nhớ băng qua ranh giới hai khối (0000 1010 + 0000 1011)", {
    given: `X = <span class='mono'>${b8(x)}</span> (${x}), Y = <span class='mono'>${b8(y)}</span> (${y}). Khối cao của cả hai số toàn bit 0. Khối cao có còn việc gì để làm không?`,
    steps: [
      [`<strong>Khối thấp</strong>: <span class='mono'>${b4(x & 15)} + ${b4(y & 15)}</span> với C<sub>I</sub> = 0 cho <span class='mono'>${lo.cout} ${lo.bits}</span> ⇒ S₃…S₀ = ${lo.bits}, C₃ = ${lo.cout}.`, "khối thấp là chuỗi FA bình thường, C<sub>I</sub> nối GND."],
      [`<strong>Dây nối</strong>: C₃ = ${lo.cout} đi vào C<sub>I</sub> của khối cao.`, "quy tắc ghép khối: C<sub>O</sub> khối thấp → C<sub>I</sub> khối cao."],
      [`<strong>Khối cao</strong>: <span class='mono'>${b4(x >> 4)} + ${b4(y >> 4)} + ${lo.cout}</span> = <span class='mono'>${hi.bits}</span>, C₇ = ${hi.cout}.`, "hai bit dữ liệu đều 0 nhưng số nhớ vào là 1, nên bit 4 của tổng vẫn bằng 1."],
    ],
    result: `S₇…S₀ = <span class='mono'>${hi.bits} ${lo.bits}</span> = ${full}, C₇ = ${hi.cout} (không tràn 8 bit).`,
    check: `${x} + ${y} = ${x + y} và <span class='mono'>${hi.bits} ${lo.bits}</span> = ${full} ✔.`,
    mistake: `bỏ dây C₃: khối cao tính 0000 + 0000 + 0 = <span class='mono'>${hiNo.bits}</span> và kết quả thành <span class='mono'>${hiNo.bits} ${lo.bits}</span> = ${wrong}, thiếu 16.`,
  });
}

// Example for the delay block: input changes 0000+0000 -> 0011+0001; carry dies out at stage 2.
function delayExample() {
  const n = 4, x = 0b0011, y = 0b0001;
  const frames = simulateRipple(x, y, n);
  const fin = addBits(x, y, n, 0);
  const sB = (f) => f.s.slice().reverse().join("");
  const cB = (f) => f.c.slice().reverse().join("");
  let settle = n;
  while (settle > 0 && sB(frames[settle - 1]) === sB(frames[n]) && cB(frames[settle - 1]) === cB(frames[n])) settle--;
  const steps = frames.slice(1, n + 1).map((f, i) => {
    const k = i + 1;
    return [
      `<strong>${k * DELAY_NS} ns:</strong> C₃C₂C₁C₀ = <span class='mono'>${cB(f)}</span>, S₃S₂S₁S₀ = <span class='mono'>${sB(f)}</span>.`,
      k === 1 ? "mỗi FA tính lại dựa trên số nhớ vào mà nó thấy ở thời điểm 0 ns (toàn 0), nên chỉ giá trị của FA₀ (có C<sub>I</sub> = 0 chắc chắn) là đáng tin; các tầng còn lại đang dùng số nhớ cũ."
        : `mỗi FA tính lại dựa trên số nhớ ra của tầng bên phải ở mốc ${(k - 1) * DELAY_NS} ns, nên thông tin đi thêm một tầng.`,
    ];
  });
  return exampleCard("Ví dụ minh hoạ 3: ngõ ra ổn định lúc nào? (0000 + 0000 đổi thành 0011 + 0001)", {
    given: `Ngõ vào đổi cùng lúc từ <span class='mono'>0000 + 0000</span> sang <span class='mono'>${b4(x)} + ${b4(y)}</span> (${x} + ${y}). Giả định mỗi FA trễ ${DELAY_NS} ns. Mỗi mốc ${DELAY_NS} ns, hãy liệt kê C₃…C₀ và S₃…S₀ rồi cho biết từ lúc nào chúng không đổi nữa.`,
    steps,
    result: `Kết quả cuối S₃S₂S₁S₀ = <span class='mono'>${fin.bits}</span> = ${fin.sum}. Ngõ ra ngừng đổi từ <strong>${settle * DELAY_NS} ns</strong>, sớm hơn mức xấu nhất ${n} × ${DELAY_NS} = ${n * DELAY_NS} ns, vì số nhớ tắt ở tầng 2 (C₂ = 0) nên không phải lan hết bốn tầng. Các giá trị tạm <span class='mono'>${sB(frames[1])}</span> và <span class='mono'>${sB(frames[2])}</span> đều sai.`,
    check: `Cộng trực tiếp: 3 + 1 = 4 = <span class='mono'>0100</span> ✔, khớp với hàng cuối. Cận ${n * DELAY_NS} ns vẫn đúng vì ${settle * DELAY_NS} ns ≤ ${n * DELAY_NS} ns.`,
    mistake: `đọc kết quả ở ${DELAY_NS * 2} ns sẽ được <span class='mono'>${sB(frames[2])}</span> = ${parseInt(sB(frames[2]), 2)}, không phải ${fin.sum} (theo mô hình lý tưởng: mọi FA trễ đúng ${DELAY_NS} ns; mạch thật có thể cho giá trị tạm khác). Mạch không tự báo “đã xong”, nên phải đợi theo cận xấu nhất ${n * DELAY_NS} ns.`,
  });
}

// ============================================================================
// Interactive widgets
// ============================================================================
const b4 = (v) => v.toString(2).padStart(4, "0");
const b8 = (v) => b4(v >> 4) + " " + b4(v & 15);

// 8-bit adder drawn as two 4-bit blocks; the carry C3 crosses from the low block to the high block.
function cascade8Widget() {
  const card = el("div", { class: "card" });
  const st = { x: 0b01011010, y: 0b00111100 };
  const out = el("div", { style: { marginTop: "10px" } });
  const mkRow = (key, name) => bitRow({
    n: 8, value: st[key], labels: name,
    onChange: (v) => { st[key] = v; paint(); },
  });
  card.append(
    el("div", { class: "small text-2", style: { marginBottom: "2px" }, text: "X (8 bit)" }), mkRow("x", "X"),
    el("div", { class: "small text-2", style: { margin: "8px 0 2px" }, text: "Y (8 bit)" }), mkRow("y", "Y"),
    out,
  );

  function block(title, color, xs, ys, cin, r, note) {
    return el("div", { class: "card", style: { padding: "10px", background: color, marginTop: "8px" } }, [
      el("div", { style: { fontWeight: "700", marginBottom: "4px" }, html: title }),
      el("div", { class: "mono small", style: { lineHeight: "1.8" }, html: `${b4(xs)} + ${b4(ys)} + C<sub>I</sub> (${cin}) = ${r.cout} ${r.bits}` }),
      el("div", { class: "small", style: { marginTop: "2px" }, html: note }),
    ]);
  }

  function paint() {
    out.replaceChildren();
    const xl = st.x & 15, yl = st.y & 15, xh = st.x >> 4, yh = st.y >> 4;
    const lo = addBits(xl, yl, 4, 0);
    const hi = addBits(xh, yh, 4, lo.cout);
    const hiNoCarry = addBits(xh, yh, 4, 0);
    const total = hi.cout * 256 + parseInt(hi.bits + lo.bits, 2);

    out.append(
      block("① Khối thấp (bit 3…0), C<sub>I</sub> nối GND", COLORS.surface2, xl, yl, 0, lo,
        `S₃…S₀ = <strong>${lo.bits}</strong>, số nhớ ra C₃ = <strong>${lo.cout}</strong>`),
      el("div", {
        class: "small", style: { textAlign: "center", margin: "6px 0", fontWeight: "600", color: lo.cout ? COLORS.peachDeep : COLORS.text3 },
        html: lo.cout ? "↓ C₃ = 1 chạy qua dây nối sang C<sub>I</sub> của khối cao ↓" : "↓ C₃ = 0: khối cao nhận C<sub>I</sub> = 0 ↓",
      }),
      block("② Khối cao (bit 7…4), C<sub>I</sub> = C₃", COLORS.surface2, xh, yh, lo.cout, hi,
        `S₇…S₄ = <strong>${hi.bits}</strong>, số nhớ ra C₇ = <strong>${hi.cout}</strong>` +
        (lo.cout && hiNoCarry.bits !== hi.bits ? ` <span class="text-3">(nếu quên số nhớ, khối này sẽ ra ${hiNoCarry.bits}, sai)</span>` : "")),
    );
    out.append(el("div", { class: "alert alert-info", style: { marginTop: "8px" }, html:
      `Kết quả S₇…S₀ = <strong class="mono">${hi.bits} ${lo.bits}</strong> = ${parseInt(hi.bits + lo.bits, 2)}. ` +
      `Kiểm tra: ${st.x} + ${st.y} = ${st.x + st.y}` +
      (hi.cout ? ` = 256 + ${parseInt(hi.bits + lo.bits, 2)}. <strong>C₇ = 1</strong>: tràn 8 bit, tổng đúng cần 9 bit (${total}).` : ` ✔`) }));
  }
  paint();
  return card;
}

// Prediction mini-quiz before the timing demo (scenario fixed: 0000+0000 -> 1111+0001).
function predictCarry() {
  const card = el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "8px" } });
  const fb = el("div", { class: "small", style: { marginTop: "8px", lineHeight: "1.8" } });
  card.append(
    el("div", { html: "<strong>Dự đoán trước:</strong> với <span class='mono'>1111 + 0001</span>, <strong>C₃</strong> (số nhớ cuối) lên 1 vào lúc nào? Chọn một đáp án." }),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" } },
      [10, 20, 30, 40].map((t) => el("button", {
        type: "button",
        class: "btn btn-outline btn-sm",
        text: `${t} ns`,
        onclick: () => {
          fb.innerHTML = t === 40
            ? "<strong>Đúng, 40 ns.</strong> C₀ lên 1 lúc 10 ns, C₁ lúc 20 ns, C₂ lúc 30 ns, và C₃ chỉ biết mình phải lên 1 khi C₂ đã đến, tức 40 ns."
            : `<strong>Chưa đúng.</strong> Ở ${t} ns, số nhớ mới chỉ đi qua ${t / 10} tầng. C₃ cần số nhớ của cả ba tầng bên phải. Hãy chạy mô phỏng bên dưới để kiểm chứng.`;
        },
      }))),
    fb,
  );
  return card;
}

// Discrete-time simulation: every FA takes DELAY_NS to react to what it sees at the start of the step.
function simulateRipple(x, y, n, cin = 0) {
  const bit = (v, i) => Math.floor(v / 2 ** i) % 2;
  let prev = { s: new Array(n).fill(0), c: new Array(n).fill(0) }; // settled outputs of 0000 + 0000
  const frames = [prev];
  for (let k = 1; k <= n; k++) {
    const cur = { s: [], c: [] };
    for (let i = 0; i < n; i++) {
      const cI = i === 0 ? cin : prev.c[i - 1];
      const tot = bit(x, i) + bit(y, i) + cI;
      cur.s.push(tot % 2);
      cur.c.push(tot >> 1);
    }
    frames.push(cur);
    prev = cur;
  }
  return frames;
}

// Step-by-step ripple with table + timing diagram. Starts from 0000 + 0000.
function delayStepWidget() {
  const n = 4;
  const st = { x: 0b1111, y: 0b0001, t: 0 };
  const card = el("div", { class: "card" });
  const body = el("div");
  const mkRow = (key, name) => bitRow({
    n, value: st[key], labels: name,
    onChange: (v) => { st[key] = v; st.t = 0; paint(); },
  });
  const btn = (text, fn) => el("button", { type: "button", class: "btn btn-outline btn-sm", text, onclick: fn });
  const bar = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", margin: "10px 0" } }, [
    btn("+10 ns", () => { if (st.t < n) { st.t += 1; paint(); } }),
    btn("Chạy đến hết", () => { st.t = n; paint(); }),
    btn("Làm lại từ 0 ns", () => { st.t = 0; paint(); }),
  ]);
  card.append(
    el("div", { class: "small text-2", style: { marginBottom: "2px" }, text: "X mới" }), mkRow("x", "X"),
    el("div", { class: "small text-2", style: { margin: "8px 0 2px" }, text: "Y mới" }), mkRow("y", "Y"),
    bar, body,
  );

  function paint() {
    body.replaceChildren();
    const frames = simulateRipple(st.x, st.y, n);
    const fin = addBits(st.x, st.y, n, 0);
    const sBits = (f) => f.s.slice().reverse().join("");

    // table of the rows revealed so far
    const head = ["t", "C₀", "C₁", "C₂", "C₃", "S₃S₂S₁S₀", "Ghi chú"];
    const rows = frames.slice(0, st.t + 1).map((f, k) => {
      const settled = k === n;
      const note = k === 0 ? "ngõ vào vừa đổi, ngõ ra còn là giá trị cũ"
        : settled ? "ổn định, đây là kết quả đúng" : `chỉ tầng 0…${k - 1} chắc chắn đúng`;
      return el("tr", { style: k === st.t ? { background: COLORS.butter } : {} }, [
        el("td", { class: "mono", style: { whiteSpace: "nowrap" }, text: `${k * DELAY_NS} ns` }),
        ...f.c.map((v) => el("td", { class: "mono", style: { textAlign: "center" }, text: String(v) })),
        el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: sBits(f) }),
        el("td", { class: "small", style: { color: settled ? COLORS.text : COLORS.text2 }, text: note }),
      ]);
    });
    body.appendChild(el("div", { style: { overflowX: "auto" } }, [
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", fontSize: "13px" } }, [
        el("thead", {}, [el("tr", {}, head.map((h) => el("th", { text: h })))]),
        el("tbody", {}, rows),
      ]),
    ]));

    // timing diagram: slot k is a snapshot at t = k * 10 ns, unrevealed slots stay blank
    const reveal = (arr) => arr.map((v, k) => (k <= st.t ? v : null));
    const sigs = [];
    for (let i = 0; i < n; i++) sigs.push({ name: "C" + sub(i), kind: "bit", role: "output", color: COLORS.peachDeep, values: reveal(frames.map((f) => f.c[i])) });
    for (let i = n - 1; i >= 0; i--) sigs.push({ name: "S" + sub(i), kind: "bit", role: "output", color: COLORS.skyDeep, values: reveal(frames.map((f) => f.s[i])) });
    body.appendChild(el("div", { style: { marginTop: "10px" } }, [
      el("div", { class: "small text-2", style: { marginBottom: "4px" }, text: "Giản đồ thời gian (mỗi cột là ảnh chụp ngõ ra tại một mốc thời gian; C là số nhớ ra, S là bit tổng):" }),
      timingDiagram({
        mode: "slot", steps: n + 1, edge: "none", width: 640, rowHeight: 26, showValues: true,
        labels: frames.map((_, k) => `${k * DELAY_NS}ns`), highlightStep: st.t, signals: sigs,
      }),
    ]));

    // status line
    const cur = frames[st.t];
    const tmpStr = sBits(cur);
    body.appendChild(el("div", { class: "alert " + (st.t === n ? "alert-success" : "alert-warning"), style: { marginTop: "8px" }, html:
      st.t === n
        ? `Sau ${n * DELAY_NS} ns mạch đã ổn định: S₃S₂S₁S₀ = <strong class="mono">${fin.bits}</strong>, C₃ = <strong>${fin.cout}</strong>, tức ${fin.total} = ${st.x} + ${st.y} ✔`
        : `t = ${st.t * DELAY_NS} ns: số nhớ vẫn đang lan. Giá trị S₃S₂S₁S₀ = <strong class="mono">${tmpStr}</strong> chỉ là kết quả tạm` +
          (tmpStr === fin.bits ? " (tình cờ đã trùng, nhưng mạch chưa thể biết điều đó)." : ", khác với kết quả cuối.") }));
  }
  paint();
  return card;
}

