// Lesson 69 (C9-L4): Nạp song song - thanh ghi PIPO và PISO.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise, ov } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { sub } from "../utils/mux.js";
import { nextState, simulate, shiftRegisterWidget } from "../utils/shift-register.js";

const SL = `Shift/${ov("Load")}`; // tín hiệu điều khiển của PISO
const S_BAR = ov("S");

export default {
  id: "parallel-load-registers",
  order: 69,
  title: "Nạp song song: PIPO và PISO",
  subtitle: "Nạp cả nhóm bit trong một xung, rồi giữ lại hoặc dịch ra từng bit",
  objective:
    "Giải thích hoạt động của thanh ghi vào song song – ra song song (PIPO); phân tích mạch PISO có tín hiệu Shift/Load dùng cổng AND–OR (tương đương MUX 2→1 ở mỗi tầng); lập bảng trạng thái khi nạp rồi dịch ra; ghép PISO (phát) với SIPO (thu) thành một đường truyền nối tiếp.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Giải thích</strong> vì sao thanh ghi PIPO chỉ \"chụp\" dữ liệu tại cạnh lên của CK." }),
        el("li", { html: "<strong>Phân tích</strong> mạch PISO: mỗi tầng chọn giữa dữ liệu song song và bit của tầng trước, theo tín hiệu " + SL + "." }),
        el("li", { html: "<strong>Lập bảng trạng thái</strong> khi nạp song song rồi dịch ra từng bit ở ngõ ra nối tiếp SO." }),
        el("li", { html: "<strong>Ghép</strong> PISO (phát) với SIPO (thu) để gửi một nhóm bit qua đúng một dây." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại: thanh ghi dịch SISO/SIPO (hai bài trước), mạch đa hợp MUX 2→1 (bài 25), cổng AND, OR, NOT (bài 13) và flip-flop D.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề: một byte, nhưng chỉ có một dây",
      p(
        "Bộ xử lý có sẵn một byte trên <strong>8 dây song song</strong> (mỗi dây mang một bit). Nhưng sợi cáp tới thiết bị kia chỉ có <strong>1 dây dữ liệu</strong>. Bài trước ta đã làm được đầu <em>thu</em>: SIPO nhận từng bit rồi xuất cả nhóm cùng lúc. Còn đầu <em>phát</em> thì sao? Ta cần mạch làm ngược lại: <strong>chụp cả byte một lần, rồi nhả ra từng bit</strong>.",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Phép ví von: " }),
        el("span", {
          html: "một nhóm 4 người đứng chụp ảnh cùng lúc (<em>nạp song song</em>), sau đó lần lượt bước qua một cửa hẹp, mỗi nhịp một người (<em>dịch ra nối tiếp</em>). Chỗ khác thực tế: trong mạch, người đứng cuối hàng ra trước, và \"ảnh chụp\" là các bit nằm trong flip-flop chứ không phải người thật.",
        }),
      ]),
      p("Để làm việc đó ta cần hai kỹ năng. Kỹ năng thứ nhất là <strong>nạp</strong>: đưa cả nhóm bit vào các flip-flop trong một xung. Kỹ năng thứ hai là <strong>dịch</strong>, bạn đã biết từ bài SISO. Bài này ghép hai kỹ năng đó lại."),
      p("<strong>Câu hỏi để suy nghĩ:</strong> nếu mỗi flip-flop D chỉ có <em>một</em> ngõ D, mà ta muốn lúc thì nạp, lúc thì dịch, thì ngõ D phải nhận dữ liệu từ đâu? (Đáp án nằm ở phần PISO bên dưới.)"),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Phần A. Thanh ghi PIPO: chụp cả nhóm bit" }),
      p(
        "<strong>PIPO</strong> (Parallel In – Parallel Out: vào song song – ra song song) là thanh ghi đơn giản nhất để \"chụp\" dữ liệu. Mỗi flip-flop D có ngõ D <strong>riêng</strong>, nối thẳng với một ngõ vào song song D<sub>i</sub> (i là số thứ tự bit, bắt đầu từ 0). <strong>Không có dây nối giữa các tầng.</strong> Cả bốn flip-flop dùng chung một đường CK.",
      ),
      p(
        "<strong>Cách hoạt động:</strong> tại <em>cạnh lên</em> của CK, mỗi flip-flop lấy mẫu ngõ D của nó. Vì vậy sau xung, Q₀Q₁Q₂Q₃ = D₀D₁D₂D₃ <strong>cùng một lúc</strong>. Giữa hai cạnh lên, ngõ ra Q <strong>giữ nguyên</strong>, dù D<sub>i</sub> có đổi thế nào đi nữa.",
      ),
      p("Nhờ tính chất \"giữ nguyên\" này, PIPO được dùng làm <strong>thanh ghi đệm</strong> (buffer register): chụp dữ liệu tại đúng một thời điểm, rồi giữ lại cho mạch phía sau đọc thong thả."),
      warnBox("Lỗi thường gặp:", "nghĩ rằng Q bám theo D liên tục như một sợi dây. Không phải: Q chỉ đổi <em>tại cạnh lên của CK</em>. Giá trị của D ở những thời điểm khác không có tác dụng."),
      exampleCard("Ví dụ minh hoạ 1: PIPO chỉ chụp giá trị tại cạnh CK", {
        given: "PIPO 4 bit, ban đầu Q₀Q₁Q₂Q₃ = <span class='mono'>0000</span>. Ngõ vào D₀D₁D₂D₃ lần lượt: ngay trước CK1 là <span class='mono'>0110</span>; giữa CK1 và CK2 đổi thành <span class='mono'>1111</span>; ngay trước CK2 đổi thành <span class='mono'>1001</span>. Tìm Q sau CK1, ở giữa hai xung, và sau CK2.",
        steps: [
          ["Tại cạnh lên CK1, D₀D₁D₂D₃ = 0110 nên Q₀Q₁Q₂Q₃ = <span class='mono'>0110</span>.", "Mỗi flip-flop D có Qₙ₊₁ = D, và D của FF<sub>i</sub> chính là D<sub>i</sub>; cả bốn cùng lấy mẫu tại cạnh lên nên cập nhật cùng lúc."],
          ["Giữa CK1 và CK2, D đổi thành 1111 nhưng chưa có cạnh lên nào, nên Q vẫn là <span class='mono'>0110</span>.", "Flip-flop chỉ lấy mẫu D tại cạnh CK; thay đổi ở D giữa hai cạnh bị bỏ qua."],
          ["Ngay trước CK2, D = 1001. Tại cạnh lên CK2, Q₀Q₁Q₂Q₃ = <span class='mono'>1001</span>.", "Lúc cạnh lên xảy ra, giá trị đang có ở D là 1001 (không phải 1111 của lúc trước)."],
        ],
        result: "Sau CK1: Q = 0110. Giữa hai xung: Q = 0110 (giữ nguyên). Sau CK2: Q = 1001. Giá trị 1111 chưa từng được chụp.",
        check: "Chuỗi giá trị D tại hai cạnh là (0110, 1001), và Q sau hai cạnh đúng bằng chuỗi này. Giá trị 1111 chỉ xuất hiện ở D giữa hai cạnh nên không xuất hiện ở Q. Kết quả khớp mô phỏng.",
        mistake: "Trả lời Q = 1111 sau CK2 (lấy giá trị D \"cuối cùng trước đó\"). Phải lấy giá trị D <em>đúng tại cạnh</em>, tức 1001.",
      }),
      tryIt(
        "PIPO 4 bit, ban đầu 0000. Giá trị D₀D₁D₂D₃ tại CK1 và CK2 lần lượt là 1010 và 0001. Q sau CK1 và sau CK2 là gì?",
        "Sau CK1: Q₀Q₁Q₂Q₃ = 1010. Sau CK2: Q₀Q₁Q₂Q₃ = 0001. PIPO không nhớ giá trị cũ: mỗi xung ghi đè hoàn toàn.",
      ),
      note("PIPO = một xung chụp cả nhóm bit, không có dây giữa các tầng, Q giữ nguyên giữa hai cạnh CK."),
      el("h3", { text: "Phần B. Thanh ghi PISO: nạp song song rồi dịch ra nối tiếp" }),
      p(
        "<strong>PISO</strong> (Parallel In – Serial Out: vào song song – ra nối tiếp) làm được cả hai việc: <em>nạp</em> cả nhóm bit, rồi <em>dịch</em> từng bit ra một dây duy nhất. Dây đó gọi là <strong>SO</strong> (Serial Output: ngõ ra nối tiếp), chính là Q cuối cùng, tức Q₃ với thanh ghi 4 bit.",
      ),
      p(
        "Nhớ lại câu hỏi ở đầu bài: ngõ D của mỗi flip-flop phải nhận dữ liệu từ <strong>hai nguồn</strong>. Khi nạp, nguồn là ngõ vào song song D<sub>i</sub>. Khi dịch, nguồn là ngõ ra Q của tầng đứng trước (Q<sub>i−1</sub>), giống thanh ghi SISO. Ta cần một \"công tắc\" chọn nguồn. Công tắc đó là tín hiệu <strong>" + SL + "</strong> (đọc là \"Shift hoặc Load gạch trên\"), gọi tắt là <strong>S</strong>:",
      ),
      simpleTable(
        ["S = " + SL, "Chế độ", "Nguồn của ngõ D (tầng i)", "Sau cạnh lên CK"],
        [
          ["0", "Nạp (Load)", "D<sub>i</sub> (ngõ vào song song)", "Q₀Q₁Q₂Q₃ = D₀D₁D₂D₃"],
          ["1", "Dịch (Shift)", "Q<sub>i−1</sub> (tầng đứng trước)", "mỗi bit dịch sang phải 1 ô; bit mới ở Q₀"],
        ],
      ),
      p(
        "<span class='small text-2'>Vì sao gạch trên ở chữ Load? Gạch trên báo rằng việc \"Load\" <strong>tích cực ở mức 0</strong>: nạp khi S = 0, không phải khi S = 1. Đây là cách đặt tên quen thuộc trong các IC, và là chỗ rất dễ nhầm.</span>",
      ),
      p("<strong>Biểu thức ngõ D của tầng i</strong> (i = 1, 2, 3). Ký hiệu D<sub>i</sub> là ngõ vào song song, còn D<sub>FFi</sub> là ngõ D thật của flip-flop thứ i:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px" } }, [
        el("div", { html: "D<sub>FFi</sub> = " + S_BAR + " · D<sub>i</sub> + S · Q<sub>i−1</sub>" }),
      ]),
      p(
        "Đọc biểu thức này như bạn đã đọc MUX 2→1 ở bài 25. Số hạng " + S_BAR + "·D<sub>i</sub> là một cổng AND \"mở\" khi S = 0 (vì " + S_BAR + " = 1), cho D<sub>i</sub> đi qua. Số hạng S·Q<sub>i−1</sub> là cổng AND \"mở\" khi S = 1, cho Q<sub>i−1</sub> đi qua. Hai cổng không bao giờ cùng mở, và cổng OR gom kết quả. Đây chính xác là <strong>MUX 2→1</strong>: đường chọn là S, kênh 0 là D<sub>i</sub>, kênh 1 là Q<sub>i−1</sub>.",
      ),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Hai cách nhìn, một mạch: " }),
        el("span", { html: "bạn có thể vẽ mỗi tầng bằng cặp AND–OR (1 NOT, 2 AND, 1 OR) hoặc bằng một khối MUX 2→1 nhỏ đặt trước flip-flop D. Trong sơ đồ minh họa bên dưới, khối MUX có nhãn 0 (nạp) ở trên và nhãn 1 (dịch) ở dưới; nhánh đang được chọn sẽ sáng màu." }),
      ]),
      p(
        "<strong>Tầng 0 (FF0):</strong> khi nạp, nó nhận D₀. Khi dịch, tầng 0 không có \"tầng đứng trước\", nên cần một ngõ vào nối tiếp <strong>SER</strong> (Serial input). <strong>Quy ước của bài này: SER = 0</strong>, nghĩa là khi dịch, số 0 được đẩy vào Q₀. Giáo trình không vẽ rõ tầng 0 của mạch PISO, nên bài giả định như vậy.",
      ),
      p(
        "<strong>Nạp ở mạch này là đồng bộ:</strong> dù S = 0, dữ liệu chỉ vào flip-flop <em>tại cạnh lên của CK</em>. Đừng nhầm với " + ov("PRE") + "/" + ov("CLR") + " (bài 48): hai ngõ đó tác động <em>ngay lập tức</em>, không cần CK.",
      ),
      exampleCard("Ví dụ minh hoạ 2: mỗi tầng chọn nguồn D theo S", {
        given: "PISO 4 bit đang có Q₀Q₁Q₂Q₃ = <span class='mono'>1101</span>, ngõ vào song song D₀D₁D₂D₃ = <span class='mono'>1101</span>. Tính ngõ D của FF1, FF2, FF3 theo D<sub>FFi</sub> = " + S_BAR + "·D<sub>i</sub> + S·Q<sub>i−1</sub>, trước hết với S = 0, sau đó với S = 1.",
        steps: [
          ["S = 0 nên " + S_BAR + " = 1. FF1: 1·D₁ + 0·Q₀ = 1·1 + 0·1 = <span class='mono'>1</span>. FF2: 1·D₂ + 0·Q₁ = 1·0 + 0·1 = <span class='mono'>0</span>. FF3: 1·D₃ + 0·Q₂ = 1·1 + 0·0 = <span class='mono'>1</span>.", "Khi S = 0 cổng AND của số hạng thứ hai bị khóa (nhân với 0), chỉ số hạng nạp D<sub>i</sub> còn hiệu lực."],
          ["Vậy khi S = 0, ba ngõ D là 1, 0, 1, đúng bằng D₁D₂D₃ = 101. Cạnh CK kế tiếp sẽ nạp các giá trị này.", "Đây là chế độ nạp: ngõ D lấy từ ngõ vào song song, không phụ thuộc Q cũ."],
          ["S = 1 nên " + S_BAR + " = 0. FF1: 0·D₁ + 1·Q₀ = 0 + 1 = <span class='mono'>1</span>. FF2: 0·D₂ + 1·Q₁ = 0 + 1 = <span class='mono'>1</span>. FF3: 0·D₃ + 1·Q₂ = 0 + 0 = <span class='mono'>0</span>.", "Khi S = 1 cổng nạp bị khóa, chỉ nhánh dịch hoạt động: mỗi ngõ D nhận Q của tầng đứng trước."],
          ["Vậy khi S = 1, ba ngõ D là 1, 1, 0, đúng bằng Q₀Q₁Q₂ = 110 (dịch sang phải một ô).", "Cạnh CK kế tiếp sẽ đẩy mỗi bit sang tầng bên phải; D₁D₂D₃ không còn ảnh hưởng."],
        ],
        result: "S = 0: ngõ D của FF1, FF2, FF3 là 1, 0, 1 (= D₁D₂D₃). S = 1: ngõ D của FF1, FF2, FF3 là 1, 1, 0 (= Q₀Q₁Q₂).",
        check: "Mô phỏng bằng script cho S = 0 → 101 và S = 1 → 110, khớp từng bước. Hai kết quả khác nhau dù Q và D cùng bằng 1101, chứng tỏ chính S quyết định nguồn.",
        mistake: "Viết ngược thành S·D<sub>i</sub> + " + S_BAR + "·Q<sub>i−1</sub>. Khi đó S = 0 lại cho ra dịch, trái với quy ước (S = 0 là nạp).",
      }),
      note("PISO: S = " + SL + " = 0 thì nạp, S = 1 thì dịch. Mỗi tầng là một MUX 2→1 rồi tới flip-flop D, và việc nạp vẫn cần cạnh CK."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: nạp rồi dịch ra",
      p("Ta theo dõi PISO 4 bit từ lúc nạp đến lúc cạn bit. Bảng ghi trạng thái <strong>sau</strong> mỗi cạnh lên CK, theo thứ tự cột Q₀ Q₁ Q₂ Q₃ (đúng thứ tự trên sơ đồ, bit dịch từ trái sang phải)."),
      loadShiftExample(),
      tryIt(
        "Nạp D₀D₁D₂D₃ = 0111 (1 xung nạp), rồi dịch với SER = 0. Chuỗi bit ở SO sau CK1, CK2, CK3, CK4 là gì? Các trạng thái Q₀Q₁Q₂Q₃ là gì?",
        "Trạng thái: 0111 (CK1, nạp), 0011, 0001, 0000. Chuỗi ở SO (= Q₃): <strong>1, 1, 1, 0</strong>. Bit ra đầu tiên là D₃ = 1 và bit ra sau cùng là D₀ = 0.",
      ),
      warnBox("Lỗi thường gặp (đếm thiếu):", "nghĩ rằng phải dịch 4 lần mới thấy bit đầu tiên. Thực ra D₃ đã nằm ở SO ngay sau <em>xung nạp</em>. Để bốn bit lần lượt xuất hiện ở SO cần <strong>1 xung nạp + 3 xung dịch</strong>."),
      p("<strong>Vì sao D₃ ra trước?</strong> Dữ liệu chỉ chạy một chiều, từ Q₀ sang Q₃. Q₃ đứng ở đầu ra nên bit nằm ở Q₃ đi ra trước; bit nằm xa nhất (Q₀) phải dịch qua ba ô nên ra sau cùng. Nói cách khác, thứ tự ra là D₃, D₂, D₁, D₀: bit cuối của nhóm song song ra đầu tiên."),
      note("Nạp 1 xung, sau đó mỗi xung dịch đẩy một bit ra SO, thứ tự D₃, D₂, D₁, D₀. Số 0 (SER) được đẩy vào từ bên trái nên thanh ghi dần về 0000."),

      // Ví dụ thực tế
      el("div", { class: "card card-soft-mint", style: { marginTop: "14px", padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: đọc 8 nút bấm bằng ít dây", style: { marginTop: 0 } }),
        p("Một bàn phím nhỏ có 8 nút, vi điều khiển lại thiếu chân. Nếu đọc từng nút riêng thì cần 8 chân. Thay vào đó, ta nối 8 nút vào 8 ngõ vào song song của một thanh ghi PISO (IC loại này có sẵn, ví dụ 74HC165). Vi điều khiển chỉ cần vài chân: một chân phát xung, một chân ra lệnh nạp, một chân đọc dữ liệu nối tiếp."),
        p("Quy trình: (1) ra lệnh nạp, thanh ghi \"chụp\" trạng thái cả 8 nút tại cùng một thời điểm; (2) phát 8 xung, đọc từng bit ở SO. <strong>Nếu không có bước nạp đồng thời</strong>, trạng thái nút có thể đổi giữa các lần đọc, và byte thu được trộn lẫn giá trị của những thời điểm khác nhau. Lưu ý: IC thật có thể nạp theo cách khác với mạch trong bài (ví dụ nạp không cần CK), nên khi dùng phải đọc datasheet."),
        p("<strong>Hãy thử:</strong> với PISO 4 bit trong phần minh họa bên dưới, đặt D₀D₁D₂D₃ = 1001 (nút 0 và nút 3 đang bấm), nạp, rồi dịch. Bạn sẽ đọc được 1, 0, 0, 1 theo thứ tự D₃, D₂, D₁, D₀."),
      ]),

      el("h3", { text: "Ghép PISO (phát) và SIPO (thu)" }),
      p("Giờ ta ghép hai bài lại. Bên phát dùng PISO: nạp byte rồi dịch ra SO. Một dây nối SO của bên phát vào ngõ vào nối tiếp của bên thu, là SIPO (bài trước). Sau đủ số xung, bên thu có lại nhóm bit song song giống hệt bên phát. Đó là cách hai hệ thống song song nói chuyện với nhau qua <strong>một</strong> dây."),
      linkExample(),
      note("PISO ở phát biến song song thành nối tiếp, SIPO ở thu biến nối tiếp thành song song. Cặp này giúp một nhóm bit đi qua một dây, đổi lại tốn thêm thời gian (mỗi xung một bit)."),
    ),
  );

  // ===== 5. Minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác",
      el("h3", { text: "A. PIPO: Q chỉ đổi khi có cạnh CK" }),
      p("Bấm vào D₀…D₃ để đổi 0/1. <strong>Quan sát:</strong> Q không đổi khi bạn bật tắt D. Chỉ khi bấm \"Xung CK ↑\" thì Q mới bằng D. Hãy đổi D vài lần rồi mới bấm CK, và kiểm tra Q khớp với D <em>lúc bấm</em>."),
      shiftRegisterWidget({ n: 4, mode: "pipo" }),

      el("h3", { text: "B. PISO: chọn nạp hoặc dịch bằng " + SL, style: { marginTop: "18px" } }),
      p("Thử theo ba bước: (1) đặt D₀…D₃ tùy ý, để S = 0 và bấm CK: nạp. (2) Chuyển S = 1. (3) <strong>Dự đoán</strong> trạng thái sau xung kế bằng các nút \"Q = ?\" bên dưới sơ đồ, rồi bấm CK và xem bạn đoán đúng không. Theo dõi nhánh MUX đang sáng (nhãn 0 là nạp, nhãn 1 là dịch) và dòng \"bit đã ra ở SO\"."),
      shiftRegisterWidget({ n: 4, mode: "piso", predict: true }),
      note("Khi S = 0, mỗi xung <em>nạp lại</em> D (bit đang ở thanh ghi bị ghi đè). Khi S = 1, dữ liệu đã nạp trôi dần ra SO và số 0 tràn vào."),

      el("h3", { text: "C. Đường truyền nối tiếp: PISO gửi, SIPO nhận", style: { marginTop: "18px" } }),
      p("Đặt D bên phát, bấm \"Nạp\" (1 xung), rồi bấm \"Gửi 1 bit\" từng lần. Mỗi lần bấm là một xung cho cả hai bên: bit ở SO đi qua dây và vào Q₀ của bên thu. Sau 4 lần, bên thu phải giống bên phát."),
      linkWidget(),
    ),
  );

  // ===== Kiểm tra nhanh =====
  container.appendChild(
    quizSection("parallel-load-registers", [
      {
        prompt: "Ở mạch PISO, " + SL + " = 0 nghĩa là gì?",
        options: [
          { label: "Nạp song song ở cạnh CK kế tiếp" },
          { label: "Dịch phải" },
          { label: "Xóa thanh ghi" },
          { label: "Giữ nguyên" },
        ],
        answer: 0,
        hint: "Gạch trên chữ Load cho biết Load tích cực ở mức nào?",
        explanation: "Gạch trên ở chữ Load nghĩa là Load tích cực ở mức 0. Khi S = 0, ngõ D của mỗi tầng lấy từ D<sub>i</sub>, và dữ liệu được nạp tại cạnh lên CK kế tiếp (không nạp ngay lập tức).",
      },
      {
        prompt: "PISO 4 bit nạp D₀D₁D₂D₃ = 1000 rồi dịch (SER = 0). Chuỗi bit ở SO sau CK1, CK2, CK3, CK4 là gì?",
        options: [{ label: "1, 0, 0, 0" }, { label: "0, 0, 0, 1" }, { label: "0, 1, 0, 0" }, { label: "1, 1, 1, 1" }],
        answer: 1,
        hint: "Bit nào nằm ở Q₃ ngay sau xung nạp? Viết ra các trạng thái 1000, 0100, ...",
        explanation: "D₃ ra trước, D₀ ra sau cùng. Các trạng thái Q₀Q₁Q₂Q₃ là 1000, 0100, 0010, 0001, nên Q₃ = 0, 0, 0, 1.",
      },
      {
        prompt: "Biểu thức ngõ D của FF2 trong PISO là gì?",
        options: [
          { label: "S·D₂ + " + S_BAR + "·Q₁" },
          { label: S_BAR + "·D₂ + S·Q₁" },
          { label: "D₂·Q₁" },
          { label: "S ⊕ Q₁" },
        ],
        answer: 1,
        hint: "S = 0 là chế độ nạp. Khi nạp thì ngõ D của FF2 lấy từ đâu?",
        explanation: "S = 0 cho D = D₂ (nạp); S = 1 cho D = Q₁ (dịch). Đúng dạng MUX 2→1 với đường chọn S.",
      },
      {
        prompt: "Ở thanh ghi PIPO, nếu ngõ vào song song đổi giữa hai cạnh CK thì ngõ ra Q thế nào?",
        options: [{ label: "Đổi ngay theo" }, { label: "Giữ nguyên đến cạnh kế tiếp" }, { label: "Về 0" }, { label: "Không xác định" }],
        answer: 1,
        hint: "Flip-flop D lấy mẫu D tại thời điểm nào?",
        explanation: "Flip-flop chỉ lấy mẫu D tại cạnh lên của CK. Giữa hai cạnh, Q giữ nguyên giá trị đã chụp.",
      },
      {
        prompt: "Thanh ghi PISO có đặc điểm nào sau đây?",
        options: [
          { label: "Một ngõ vào, nhiều ngõ ra" },
          { label: "Một ngõ vào, một ngõ ra" },
          { label: "Nhiều ngõ vào, nhiều ngõ ra" },
          { label: "Nhiều ngõ vào (song song), một ngõ ra (nối tiếp)" },
        ],
        answer: 3,
        hint: "Chữ cái đầu của PISO: Parallel In, Serial Out.",
        explanation: "Vào song song (nhiều ngõ D<sub>i</sub>) và ra nối tiếp (một ngõ SO). Còn \"một vào, nhiều ra\" là SIPO.",
      },
    ]),
  );

  // ===== Bài tập =====
  const rPIPO = simulate([0, 0, 0, 0], ["1010", "1010", "0001"].map((s) => ({ mode: "load", io: { p: s.split("").map(Number) } })));
  const rPISO = simulate(
    [0, 0, 0, 0],
    [{ mode: "load", io: { p: [0, 1, 0, 1] } }, ...[1, 2, 3, 4].map(() => ({ mode: "right", io: { ser: 0 } }))],
  );
  container.appendChild(
    section(
      "Bài tập",
      p("Làm từ dễ đến khó. Hãy viết ra giấy trước khi mở gợi ý hoặc đáp án."),
      exercise(
        "Bài 1 (dễ): PIPO",
        "PIPO 4 bit, ban đầu 0000. Giá trị D₀D₁D₂D₃ tại ba cạnh CK lần lượt là 1010, 1010, 0001. Liệt kê Q₀Q₁Q₂Q₃ sau CK1, CK2, CK3.",
        ["Mỗi cạnh CK, Q lấy đúng giá trị D tại cạnh đó."],
        `Sau CK1: <strong>${rPIPO[1].join("")}</strong>; sau CK2: <strong>${rPIPO[2].join("")}</strong> (D không đổi nên Q không đổi); sau CK3: <strong>${rPIPO[3].join("")}</strong>.`,
      ),
      exercise(
        "Bài 2 (vừa): PISO nạp rồi dịch",
        "PISO 4 bit (SER = 0) nạp D₀D₁D₂D₃ = 0101 ở CK1, rồi dịch ở CK2…CK5. Lập bảng trạng thái và cho biết chuỗi bit ở SO sau CK1…CK4.",
        [
          "CK1 chỉ nạp. Q₀Q₁Q₂Q₃ sau CK1 bằng gì?",
          "Từ CK2, mỗi bit dịch một ô sang phải và số 0 vào Q₀. SO là Q₃.",
        ],
        `Trạng thái Q₀Q₁Q₂Q₃: CK1 = ${rPISO[1].join("")} (SO = ${rPISO[1][3]}); CK2 = ${rPISO[2].join("")} (SO = ${rPISO[2][3]}); CK3 = ${rPISO[3].join("")} (SO = ${rPISO[3][3]}); CK4 = ${rPISO[4].join("")} (SO = ${rPISO[4][3]}); CK5 = ${rPISO[5].join("")} (SO = ${rPISO[5][3]}, thanh ghi đã rỗng). Bốn bit dữ liệu ở SO sau CK1…CK4 là <strong>${rPISO.slice(1, 5).map((q) => q[3]).join(", ")}</strong> = D₃, D₂, D₁, D₀.`,
      ),
      exercise(
        "Bài 3 (vừa): quên chuyển " + SL,
        "Một người quên chuyển " + SL + " và để S = 0 mãi. SO sẽ thế nào? Nếu thay vào đó người đó để S = 1 ngay từ đầu (chưa nạp), SO sẽ thế nào?",
        [
          "S = 0 thì mỗi cạnh CK làm gì?",
          "S = 1 thì dữ liệu song song D có đi vào flip-flop không?",
        ],
        "<strong>S = 0 mãi:</strong> mỗi xung đều nạp lại D₀…D₃ nên chẳng có gì dịch; SO = Q₃ luôn bằng D₃ (không đổi nếu D đứng yên). <strong>S = 1 từ đầu:</strong> mạch hoạt động như SISO với ngõ vào SER (=0); dữ liệu song song không bao giờ vào, SO toàn 0 (từ trạng thái xóa).",
      ),
      exercise(
        "Bài 4 (khó): đếm xung khi truyền một byte",
        "Bên phát là PISO 8 bit, bên thu là SIPO 8 bit, cùng nhận xung CK từ phía phát. Cần tổng cộng bao nhiêu xung CK, tính cả xung nạp, để bên thu có đủ byte đúng? Vì sao không phải 8?",
        [
          "Xung nạp có đẩy bit nào vào bên thu không?",
          "Đối chiếu ví dụ 4 (4 bit): CK1 nạp, rồi CK2…CK5 mỗi xung đưa 1 bit vào bên thu. Với 8 bit thì sao?",
        ],
        "Cần <strong>9 xung</strong>: 1 xung nạp + 8 xung dịch. Xung nạp chỉ chụp dữ liệu ở bên phát, chưa đưa bit nào sang bên thu; sau đó mỗi xung dịch đưa đúng 1 bit sang, nên 8 bit cần 8 xung dịch. (Với 4 bit là 1 + 4 = 5 xung, như ví dụ 4.)",
      ),
      exercise(
        "Bài 5 (giải thích bằng lời): vì sao mỗi tầng PISO là một MUX 2→1?",
        "Giải thích bằng lời vì sao mỗi tầng của PISO (trừ quy ước tầng 0) có thể thay bằng một MUX 2→1 đặt trước flip-flop D. Đường chọn, kênh 0 và kênh 1 là gì?",
        [
          "Nhìn biểu thức " + S_BAR + "·D<sub>i</sub> + S·Q<sub>i−1</sub>: có mấy nguồn dữ liệu, và ai chọn giữa chúng?",
          "So với Y = " + S_BAR + "·I₀ + S·I₁ ở bài 25 (MUX 2→1).",
        ],
        "Mỗi tầng phải chọn <em>một trong hai</em> nguồn dữ liệu cho ngõ D theo tín hiệu S. Đó đúng là chức năng của MUX 2→1: <strong>S là đường chọn</strong>, <strong>kênh 0 (I₀) là D<sub>i</sub></strong> (nạp), <strong>kênh 1 (I₁) là Q<sub>i−1</sub></strong> (dịch). Ngõ ra MUX nối vào ngõ D của flip-flop.",
      ),
    ),
  );

  // ===== Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "<strong>PIPO:</strong> một xung chụp cả nhóm bit; không có dây giữa các tầng; Q giữ nguyên giữa hai cạnh CK (thanh ghi đệm).",
        "<strong>PISO:</strong> " + SL + " = 0 thì nạp song song, = 1 thì dịch ra nối tiếp. Việc nạp vẫn cần cạnh CK (đồng bộ).",
        "Mỗi tầng PISO là <strong>MUX 2→1 + flip-flop D</strong>: D<sub>FFi</sub> = " + S_BAR + "·D<sub>i</sub> + S·Q<sub>i−1</sub>.",
        "Bit ở tầng cuối (D₃) ra SO <strong>đầu tiên</strong>, ngay sau xung nạp; thứ tự ra là D₃, D₂, D₁, D₀.",
        "<strong>Ứng dụng:</strong> PISO (phát) + SIPO (thu) truyền một nhóm bit qua một dây, hoặc đọc nhiều nút bấm bằng ít chân. Bài sau: thanh ghi dịch hai chiều, chọn dịch trái hoặc phải bằng một tín hiệu điều khiển.",
      ]),
    ),
  );
}

// =====================================================================
// Helpers
// =====================================================================

// Thẻ "Ví dụ minh hoạ": đề, các bước kèm lý do, rồi kết quả/kiểm tra giấu trong <details>.
function exampleCard(title, { given, steps, table, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el("ol", { style: { lineHeight: "1.7", paddingLeft: "20px" } }, steps.map(([a, b]) =>
        el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" }),
      )),
    ]),
    ...(table ? [table] : []),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

function warnBox(title, html) {
  return el("div", { class: "alert alert-warning", style: { marginTop: "10px" } }, [
    el("strong", { text: title + " " }),
    el("span", { html }),
  ]);
}

function note(html) {
  return el("div", { class: "summary", style: { marginTop: "10px" } }, [
    el("strong", { text: "Tóm ý: " }),
    el("span", { html }),
  ]);
}

// "Tự thử": học viên dự đoán trước, đáp án nằm trong <details>.
function tryIt(question, answer) {
  return el("div", { class: "card card-soft-butter", style: { marginTop: "10px", padding: "12px" } }, [
    el("strong", { text: "Tự thử (hãy đoán trước khi mở đáp án): " }),
    el("span", { html: question }),
    el("details", { style: { marginTop: "6px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600", color: COLORS.text2 }, text: "Xem đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

const bitTd = (v, extra = {}) =>
  el("td", { class: "mono", style: { textAlign: "center", background: v === 1 ? COLORS.logic1Bg : COLORS.logic0Bg, ...extra }, text: String(v) });
const plainTd = (t, extra = {}, html = false) =>
  el("td", { class: "mono", style: { textAlign: "center", ...extra }, ...(html ? { html: t } : { text: String(t) }) });

// Bảng nhỏ: tiêu đề + các hàng ô văn bản (HTML).
function simpleTable(headers, rows) {
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "260px" } }, [
      el("thead", {}, [el("tr", {}, headers.map((h) => el("th", { style: { textAlign: "center" }, html: h })))]),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c) => plainTd(c, {}, true))))),
    ]),
  ]);
}

// Bảng trạng thái từ một mô phỏng: steps[k] = { mode, io }, labels[k] = nhãn xung, sCol[k] = giá trị S ("–" nếu không có).
function stateTable(history, labels, sCol, soNotes) {
  const rows = history.map((q, r) => {
    const first = r === 0;
    return el("tr", {}, [
      plainTd(first ? "đầu" : labels[r - 1]),
      plainTd(first ? "–" : sCol[r - 1]),
      ...q.map((v) => bitTd(v, { fontWeight: "700" })),
      plainTd(first ? "" : soNotes[r - 1], { textAlign: "left" }, true),
    ]);
  });
  return el("div", { style: { overflowX: "auto", maxWidth: "100%", marginTop: "8px" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", minWidth: "320px" } }, [
      el("thead", {}, [
        el("tr", {}, [
          "Sau xung", SL, `Q${sub(0)}`, `Q${sub(1)}`, `Q${sub(2)}`, `Q${sub(3)} = SO`, "Bit ra ở SO",
        ].map((h) => el("th", { style: { textAlign: "center" }, html: h }))),
      ]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// Một hàng ô bit có nhãn Q (dùng cho widget ghép PISO + SIPO).
function bitRow(bits, flashIdx = []) {
  return el("div", { style: { display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap" } },
    bits.map((v, i) =>
      el("div", { style: { textAlign: "center" } }, [
        el("div", {
          class: "mono",
          style: {
            width: "40px", height: "40px", borderRadius: "8px", fontWeight: "700", fontSize: "1.15em",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: v ? COLORS.logic1Bg : COLORS.logic0Bg,
            border: `2px solid ${flashIdx.includes(i) ? COLORS.butterDeep : v ? COLORS.logic1 : COLORS.logic0}`,
          },
          text: String(v),
        }),
        el("div", { class: "small text-2", text: `Q${sub(i)}` }),
      ])),
  );
}

// =====================================================================
// Ví dụ 3: PISO nạp 1101 rồi dịch (số liệu lấy từ simulate())
// =====================================================================
function loadShiftExample() {
  const D = [1, 1, 0, 1];
  const steps = [{ mode: "load", io: { p: D } }, ...[1, 2, 3, 4].map(() => ({ mode: "right", io: { ser: 0 } }))];
  const h = simulate([0, 0, 0, 0], steps);
  const bitName = ["D₃", "D₂", "D₁", "D₀"];
  const soNotes = h.slice(1).map((q, k) => (k < 4 ? `${bitName[k]} = ${q[3]}` : "thanh ghi đã rỗng"));
  const labels = h.slice(1).map((_, k) => `CK${k + 1}`);
  const sCol = h.slice(1).map((_, k) => (k === 0 ? "0 (nạp)" : "1 (dịch)"));
  const s = (q) => q.join("");

  return exampleCard("Ví dụ minh hoạ 3: PISO nạp rồi dịch", {
    given: "PISO 4 bit, ban đầu Q₀Q₁Q₂Q₃ = <span class='mono'>0000</span>. Ngõ vào song song D₀D₁D₂D₃ = <span class='mono'>1101</span>, SER = 0. CK1 diễn ra với S = 0, các xung CK2…CK5 diễn ra với S = 1. Lập bảng trạng thái và đọc chuỗi bit ở SO.",
    steps: [
      [`CK1, S = 0 (nạp): cả bốn ngõ D lấy từ D<sub>i</sub> nên Q₀Q₁Q₂Q₃ = <span class='mono'>${s(h[1])}</span>. SO = Q₃ = ${h[1][3]}.`, "Ở chế độ nạp, mỗi MUX chọn kênh 0 (D<sub>i</sub>), và flip-flop chụp giá trị đó tại cạnh lên."],
      [`CK2, S = 1 (dịch): FF0 nhận SER = 0; FF1 nhận Q₀ cũ = ${h[1][0]}; FF2 nhận Q₁ cũ = ${h[1][1]}; FF3 nhận Q₂ cũ = ${h[1][2]}. Vậy Q = <span class='mono'>${s(h[2])}</span>, SO = ${h[2][3]}.`, "Ở chế độ dịch, MUX chọn kênh 1. Mọi flip-flop lấy mẫu giá trị <em>cũ</em> của tầng trước rồi cập nhật cùng lúc, nên mỗi bit chỉ nhích đúng một ô."],
      [`CK3, S = 1: từ ${s(h[2])} dịch thành <span class='mono'>${s(h[3])}</span>, SO = ${h[3][3]}.`, "Cùng quy tắc: bit nào đang ở Q₂ vào Q₃, và số 0 mới vào Q₀."],
      [`CK4, S = 1: Q = <span class='mono'>${s(h[4])}</span>, SO = ${h[4][3]}.`, "Bit D₀ (xa nhất, nằm ở Q₀ lúc nạp) đến Q₃ sau 3 lần dịch."],
      [`CK5, S = 1: Q = <span class='mono'>${s(h[5])}</span>, SO = ${h[5][3]}.`, "Chỉ còn số 0 do SER đẩy vào, nên thanh ghi rỗng."],
    ],
    table: stateTable(h, labels, sCol, soNotes),
    result: `Chuỗi ở SO sau CK1…CK4 là <strong>${h.slice(1, 5).map((q) => q[3]).join(", ")}</strong> = D₃, D₂, D₁, D₀. Cần 1 xung nạp + 3 xung dịch để cả 4 bit lần lượt xuất hiện ở SO.`,
    check: `Đọc ngược D₀D₁D₂D₃ = 1101 được D₃D₂D₁D₀ = 1, 0, 1, 1, trùng chuỗi ở SO. Sau CK5 thanh ghi về 0000 vì SER = 0 (script mô phỏng cho cùng bảng).`,
    mistake: "Nghĩ chuỗi ra là D₀, D₁, D₂, D₃ = 1, 1, 0, 1 (giống thứ tự viết). Với mạch dịch phải này, bit ra đầu tiên là D₃, nên chuỗi là 1, 0, 1, 1.",
  });
}

// =====================================================================
// Ví dụ 4: ghép PISO + SIPO
// =====================================================================
function linkExample() {
  const D = [1, 1, 0, 1];
  let tx = nextState([0, 0, 0, 0], "load", { p: D });
  let rx = [0, 0, 0, 0];
  const rows = [["sau CK1 (nạp)", "–", tx.join(""), rx.join("")]];
  const wire = [];
  const rxHist = [rx];
  for (let k = 1; k <= 4; k++) {
    const bit = tx[3]; // SO ngay trước cạnh lên
    wire.push(bit);
    rx = nextState(rx, "right", { ser: bit });
    tx = nextState(tx, "right", { ser: 0 });
    rxHist.push(rx);
    rows.push([`sau CK${k + 1}`, String(bit), tx.join(""), rx.join("")]);
  }
  const table = simpleTable(
    ["Xung", "Bit trên dây (SO ngay trước xung)", "Bên phát Q₀Q₁Q₂Q₃", "Bên thu Q₀Q₁Q₂Q₃"],
    rows,
  );
  return exampleCard("Ví dụ minh hoạ 4: gửi 1101 qua một dây", {
    given: "Bên phát là PISO 4 bit, bên thu là SIPO 4 bit (ban đầu 0000), nối SO của phát vào ngõ vào nối tiếp của thu. Bên phát có D₀D₁D₂D₃ = <span class='mono'>1101</span>. CK1 nạp bên phát; sau đó CK2…CK5 là bốn xung dịch, mỗi xung bên thu cũng nhận một bit.",
    steps: [
      [`Sau CK1 bên phát có Q₀Q₁Q₂Q₃ = ${[1, 1, 0, 1].join("")}, nên SO = Q₃ = 1 đang nằm sẵn trên dây.`, "Nạp song song xong, bit D₃ đã ở ngõ ra nối tiếp."],
      [`CK2: bên thu lấy mẫu bit trên dây (${wire[0]}) vào Q₀: <span class='mono'>${rxHist[1].join("")}</span>. Cùng lúc bên phát dịch, SO mới = ${wire[1]}.`, "Cả hai bên cùng nhận cạnh lên, nên bên thu lấy bit cũ trước khi bên phát đổi SO (giống nguyên tắc \"lấy mẫu giá trị cũ\")."],
      [`CK3: bit ${wire[1]} vào Q₀, bit trước dịch sang Q₁: <span class='mono'>${rxHist[2].join("")}</span>.`, "Bên thu là thanh ghi SIPO: mỗi xung dịch phải và nhận bit mới ở Q₀."],
      [`CK4: bit ${wire[2]} vào: <span class='mono'>${rxHist[3].join("")}</span>. CK5: bit ${wire[3]} vào: <span class='mono'>${rxHist[4].join("")}</span>.`, "Sau 4 bit bên thu đã đầy; bit đến đầu tiên (D₃) đã đi xa nhất, tới Q₃."],
    ],
    table,
    result: `Bên thu có Q₀Q₁Q₂Q₃ = <strong>${rxHist[4].join("")}</strong>, bằng đúng D₀D₁D₂D₃ của bên phát. Chuỗi trên dây là ${wire.join(", ")}.`,
    check: `So sánh từng vị trí: Q₀ = D₀ = 1, Q₁ = D₁ = 1, Q₂ = D₂ = 0, Q₃ = D₃ = 1. Dữ liệu song song được tái tạo đúng chỗ, vì bit gửi trước (D₃) đi đến Q₃ ở xa nhất. Chỉ đọc bên thu <em>sau đủ 4 xung</em> (như bài SIPO).`,
    mistake: "Đọc bên thu sau 2 xung dịch: được 0100 chứ không phải 1101. Dữ liệu chỉ hợp lệ khi đã nhận đủ số bit. Ghi chú: mạch thật phải bảo đảm hai bên dùng chung clock hoặc có cách đồng bộ; bài này chỉ mô phỏng ở mức \"mỗi xung một bit\".",
  });
}

// =====================================================================
// Widget C: PISO (phát) nối với SIPO (thu) bằng một dây
// =====================================================================
function linkWidget() {
  const N = 4;
  const st = { d: [1, 1, 0, 1], tx: [0, 0, 0, 0], rx: [0, 0, 0, 0], sent: 0, loaded: null, wire: null };
  const card = el("div", { class: "card" });
  const q2s = (q) => q.join("");

  function load() {
    st.tx = nextState(st.tx, "load", { p: st.d });
    st.rx = [0, 0, 0, 0];
    st.sent = 0;
    st.loaded = st.d.slice();
    st.wire = st.tx[N - 1];
    draw();
  }
  function send() {
    const bit = st.tx[N - 1]; // SO ngay trước cạnh lên
    st.rx = nextState(st.rx, "right", { ser: bit });
    st.tx = nextState(st.tx, "right", { ser: 0 });
    st.sent += 1;
    st.wire = st.tx[N - 1];
    draw();
  }
  function reset() {
    st.tx = [0, 0, 0, 0];
    st.rx = [0, 0, 0, 0];
    st.sent = 0;
    st.loaded = null;
    st.wire = null;
    draw();
  }

  const btn = (text, fn, cls = "btn btn-outline btn-sm") => el("button", { class: cls, text, onclick: fn });

  function status() {
    if (st.loaded === null) return { color: COLORS.text2, text: "Chưa nạp. Đặt D rồi bấm \"Nạp\"." };
    if (st.sent < N) return { color: COLORS.text2, text: `Chưa hợp lệ: bên thu mới nhận ${st.sent}/${N} bit.` };
    const ok = q2s(st.rx) === q2s(st.loaded);
    if (st.sent === N) {
      return ok
        ? { color: COLORS.success, text: `Dữ liệu sẵn sàng: bên thu Q₀Q₁Q₂Q₃ = ${q2s(st.rx)} = D₀D₁D₂D₃ đã nạp.` }
        : { color: COLORS.error, text: "Có lỗi: bên thu không khớp dữ liệu đã nạp." };
    }
    return { color: COLORS.warning, text: `Đã gửi ${st.sent} bit (nhiều hơn ${N}): các bit 0 đẩy bit cũ ra khỏi bên thu. Hãy đọc đúng sau ${N} bit.` };
  }

  function draw() {
    const s = status();
    card.replaceChildren(
      el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        el("span", { class: "small text-2", text: "Dữ liệu song song bên phát:" }),
        ...st.d.map((v, i) => el("button", {
          class: `btn btn-sm ${v ? "btn-primary" : "btn-outline"}`,
          html: `D${sub(i)} = ${v}`,
          onclick: () => { st.d[i] ^= 1; draw(); },
        })),
      ]),
      el("div", { style: { display: "flex", gap: "12px", alignItems: "center", justifyContent: "center", flexWrap: "wrap", margin: "14px 0" } }, [
        el("div", { style: { textAlign: "center" } }, [
          el("div", { class: "small", style: { fontWeight: "700", marginBottom: "4px" }, text: "Bên phát (PISO)" }),
          bitRow(st.tx, []),
        ]),
        el("div", { style: { textAlign: "center", minWidth: "90px" } }, [
          el("div", { class: "small text-2", text: "dây nối tiếp SO →" }),
          el("div", {
            class: "mono",
            style: {
              fontWeight: "700", fontSize: "1.2em", padding: "4px 10px", borderRadius: "8px",
              background: st.wire === 1 ? COLORS.logic1Bg : COLORS.logic0Bg,
              border: `2px solid ${st.wire === 1 ? COLORS.logic1 : COLORS.logic0}`,
            },
            text: st.wire === null ? "–" : String(st.wire),
          }),
        ]),
        el("div", { style: { textAlign: "center" } }, [
          el("div", { class: "small", style: { fontWeight: "700", marginBottom: "4px" }, text: "Bên thu (SIPO)" }),
          bitRow(st.rx, []),
        ]),
      ]),
      el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap" } }, [
        btn("Nạp (1 xung, S = 0)", load, "btn btn-primary btn-sm"),
        btn("Gửi 1 bit (S = 1)", send, "btn btn-primary btn-sm"),
        btn("Làm lại", reset),
      ]),
      el("div", { class: "small", style: { marginTop: "8px", minHeight: "1.3em", color: s.color }, text: s.text }),
    );
  }
  draw();
  return card;
}
