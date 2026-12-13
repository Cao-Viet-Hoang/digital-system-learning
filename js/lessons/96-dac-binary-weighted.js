// Lesson 96: DAC dùng điện trở trọng số nhị phân (binary-weighted resistor DAC). Outline: C13-L2.
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, splitView, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { weightedOutput, weightedBranches, bitWeights, staircasePlot } from "../utils/dac-adc.js";
import { drawResistor, drawOpAmp, drawSwitch, drawGround } from "../utils/analog-svg.js";
import { svgText } from "../utils/waveform.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const SAT = 13; // |V_a| kẹp ở 13 V khi nguồn op-amp là ±15 V (theo dàn ý)

export default {
  id: "dac-binary-weighted",
  order: 96,
  title: "DAC dùng điện trở trọng số nhị phân",
  subtitle: "Điện trở R, 2R, 4R, 8R tạo ra các dòng điện có trọng số 8 : 4 : 2 : 1.",
  objective:
    "Giải thích cách mạch DAC điện trở trọng số tạo trọng số bit; tính dòng điện từng nhánh, dòng tổng I_a và điện áp ra V_a; chọn R_F để đổi thang đo; nêu được hai nhược điểm khiến loại DAC này ít dùng.",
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
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>giải thích</strong> vì sao các điện trở R, 2R, 4R, 8R tạo ra các dòng điện theo tỉ lệ 8 : 4 : 2 : 1;" }),
        el("li", { html: "<strong>giải thích</strong> vai trò của op-amp mắc đảo (đất ảo, điện trở hồi tiếp R<sub>F</sub>) khi đổi dòng thành điện áp;" }),
        el("li", { html: "<strong>tính</strong> dòng từng nhánh, dòng tổng I<sub>a</sub> và điện áp ra V<sub>a</sub> từ một mã nhị phân;" }),
        el("li", { html: "<strong>chọn</strong> R<sub>F</sub> để đổi bước nhảy SS (đổi thang đo) của DAC;" }),
        el("li", { html: "<strong>nêu</strong> hai nhược điểm khiến loại DAC này ít được dùng khi số bit lớn." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Làm sao để bit b₃ “nặng” gấp đôi bit b₂?",
      p(
        "Ở bài trước, ta biết DAC tính điện áp ra theo <strong>trọng số bit</strong>: bit b<sub>i</sub> bằng 1 thì đóng góp 2<sup>i</sup> · SS. Với DAC 4 bit, trọng số của b₃, b₂, b₁, b₀ lần lượt là <strong>8 : 4 : 2 : 1</strong> (tính theo SS). Câu hỏi hôm nay: <em>bằng linh kiện điện tử nào ta có thể tạo ra những trọng số đó?</em>",
      ),
      p(
        "Hãy nhớ lại hình ảnh “vòi nước” của bài trước: mỗi bit là một vòi, vòi của bit cao to gấp đôi vòi của bit liền sau. Trong mạch điện, “lưu lượng nước” tương ứng với <strong>dòng điện</strong>, và “độ to của vòi” tương ứng với <strong>độ dẫn điện</strong>: điện trở càng nhỏ thì càng dễ cho dòng chạy qua. (Ví von này khác thực tế ở chỗ: nước chảy được thì mới chảy, còn dòng điện chỉ chạy khi có <em>hiệu điện thế</em> hai đầu điện trở.)",
      ),
      el("div", { class: "alert alert-info" }, [
        el("strong", { text: "Định luật Ohm: " }),
        el("span", {
          html: "<span class='mono'>I = V / R</span>. I là dòng điện (đơn vị ampe, A), V là điện áp giữa hai đầu điện trở (vôn, V), R là điện trở (ôm, Ω). Cùng một điện áp V, điện trở <strong>nhỏ đi một nửa</strong> thì dòng điện <strong>lớn gấp đôi</strong>.",
        }),
      ]),
      p(
        "Ý tưởng của bài: lấy một điện áp chuẩn V<sub>REF</sub> cố định, đặt lên bốn điện trở khác nhau <span class='mono'>R, 2R, 4R, 8R</span>. Bốn dòng điện sẽ có tỉ lệ <span class='mono'>1 : ½ : ¼ : ⅛</span>, tức là <strong>8 : 4 : 2 : 1</strong> khi quy đổi. Bit nào bằng 1 thì cho dòng của nhánh đó chạy; mọi dòng được <em>cộng</em> lại, rồi một mạch op-amp biến tổng dòng thành điện áp. Đó chính là <strong>DAC điện trở trọng số nhị phân</strong> (binary-weighted resistor DAC).",
      ),
      exampleCard("Ví dụ minh hoạ 1: cùng điện áp, điện trở khác nhau", {
        given: "Đặt V<sub>REF</sub> = 8 V lên bốn điện trở riêng biệt: 10 kΩ, 20 kΩ, 40 kΩ, 80 kΩ. Tính dòng qua từng điện trở và tỉ lệ giữa chúng.",
        steps: [
          [
            "Dùng I = V / R cho từng điện trở. Ghi chú: 1 kΩ = 1000 Ω, và 1 mA = 0,001 A. Có mẹo: <strong>điện áp (V) chia cho điện trở (kΩ) cho ra dòng điện (mA)</strong>.",
            "Định luật Ohm áp dụng được cho mỗi điện trở riêng vì cả bốn cùng nối vào điện áp 8 V.",
          ],
          [
            "8 V / 10 kΩ = <strong>0,8 mA</strong>; 8 V / 20 kΩ = <strong>0,4 mA</strong>; 8 V / 40 kΩ = <strong>0,2 mA</strong>; 8 V / 80 kΩ = <strong>0,1 mA</strong>.",
            "Mỗi lần điện trở tăng gấp đôi, dòng giảm đi một nửa (I tỉ lệ nghịch với R).",
          ],
          [
            "Tỉ lệ: 0,8 : 0,4 : 0,2 : 0,1 = <strong>8 : 4 : 2 : 1</strong> (chia cả bốn số cho 0,1).",
            "Đây đúng là dãy trọng số của bit b₃, b₂, b₁, b₀.",
          ],
        ],
        result: "Dòng lần lượt 0,8 mA; 0,4 mA; 0,2 mA; 0,1 mA — tỉ lệ 8 : 4 : 2 : 1.",
        check: "Nhân ngược: 0,8 mA × 10 kΩ = 8 V; 0,4 mA × 20 kΩ = 8 V; 0,2 mA × 40 kΩ = 8 V; 0,1 mA × 80 kΩ = 8 V. Cả bốn đều trở về 8 V.",
        mistake: "Nghĩ rằng điện trở lớn nhất thì “nặng” nhất. Sai: điện trở lớn cho dòng <em>nhỏ</em>. Nhánh nặng nhất (MSB) phải dùng điện trở <em>nhỏ nhất</em> (R).",
      }),
      el("div", { class: "card card-soft-butter", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Dự đoán trước khi đọc tiếp: " }),
        el("span", { html: "nếu một nhánh dùng điện trở <strong>5 kΩ</strong> và vẫn đặt 8 V, dòng là bao nhiêu? Nhánh đó “nặng” hơn hay “nhẹ” hơn nhánh 10 kΩ?" }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { text: "Xem đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
          el("div", { class: "small", style: { paddingTop: "6px" }, html: "8 V / 5 kΩ = <strong>1,6 mA</strong>, gấp đôi nhánh 10 kΩ (0,8 mA) nên nặng hơn. Điện trở nhỏ một nửa thì dòng gấp đôi." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> điện trở nhỏ một nửa ⇒ dòng gấp đôi. Chọn điện trở R, 2R, 4R, 8R là cách rẻ nhất để tạo dòng có trọng số 8 : 4 : 2 : 1."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi: các nhánh điện trở và op-amp cộng dòng",

      // --- 3A: op-amp tối thiểu ---
      el("h3", { text: "A. Op-amp tối thiểu: biến dòng điện thành điện áp" }),
      p(
        "Tổng dòng của các nhánh vẫn là <em>dòng điện</em>, trong khi DAC phải cho ra <em>điện áp</em>. Việc đổi dòng thành áp do một <strong>op-amp</strong> (khuếch đại thuật toán, operational amplifier) làm. Bạn không cần biết bên trong nó; chỉ cần nhớ một cách mắc duy nhất gọi là <strong>khuếch đại đảo</strong> (inverting amplifier).",
      ),
      invertingCard(),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Op-amp có hai ngõ vào, ký hiệu (+) và (−), và một ngõ ra. Ở đây ngõ vào (+) nối xuống mass (0 V)." }),
        el("li", {
          html: "Điện trở <strong>hồi tiếp</strong> R<sub>F</sub> (feedback resistor) nối từ ngõ ra về ngõ vào (−). Nhờ đó op-amp tự điều chỉnh ngõ ra sao cho ngõ vào (−) luôn ở <strong>≈ 0 V</strong>. Ta gọi điểm này là <strong>đất ảo</strong> (virtual ground): điện áp của nó như mass, nhưng nó không được nối thẳng xuống mass.",
        }),
        el("li", { html: "Ngõ vào của op-amp gần như <em>không nhận dòng</em>. Vì vậy mọi dòng I<sub>a</sub> chảy vào nút (−) buộc phải đi tiếp qua R<sub>F</sub> để ra ngõ ra." }),
        el("li", {
          html: "Dòng chạy từ nút (0 V) qua R<sub>F</sub> đến ngõ ra, nên điện áp ngõ ra phải <em>thấp hơn</em> 0 V đúng bằng điện áp rơi trên R<sub>F</sub>: <span class='mono'>V<sub>a</sub> = −I<sub>a</sub> · R<sub>F</sub></span>.",
        }),
      ]),
      el("div", { class: "alert alert-warning" }, [
        el("strong", { text: "Lỗi thường gặp: " }),
        el("span", { html: "dấu trừ trong V<sub>a</sub> đến từ việc op-amp <em>mắc đảo</em>, <strong>không</strong> có nghĩa mã số là số âm. Mã nhị phân của ta vẫn là số không dấu 0…15; độ lớn của V<sub>a</sub> vẫn tính như bài trước." }),
      ]),
      exampleCard("Ví dụ minh hoạ 2: dòng 0,25 mA chạy vào nút (−)", {
        given: "Op-amp mắc đảo có R<sub>F</sub> = 4 kΩ. Tổng dòng chảy vào nút (−) là I<sub>a</sub> = 0,25 mA. Tính V<sub>a</sub>.",
        steps: [
          ["Nút (−) ở 0 V (đất ảo).", "Hồi tiếp giữ ngõ vào (−) bằng điện áp ngõ vào (+), mà (+) đang nối mass."],
          ["Toàn bộ 0,25 mA đi qua R<sub>F</sub>, nên điện áp rơi trên R<sub>F</sub> là 0,25 mA × 4 kΩ = <strong>1 V</strong>.", "Ngõ vào op-amp không hút dòng nên không có dòng nào “rẽ” đi nơi khác; mA × kΩ cho ra V."],
          ["Đầu R<sub>F</sub> phía nút (−) ở 0 V, đầu kia (ngõ ra) phải thấp hơn 1 V: V<sub>a</sub> = 0 − 1 V = <strong>−1 V</strong>.", "Dòng điện chỉ chạy từ nơi có điện áp cao tới nơi thấp, nên ngõ ra thấp hơn nút (−)."],
        ],
        result: "V<sub>a</sub> = −I<sub>a</sub> · R<sub>F</sub> = −0,25 mA × 4 kΩ = −1 V.",
        check: "Tính ngược bằng định luật Ohm: hiệu điện thế hai đầu R<sub>F</sub> là 0 V − (−1 V) = 1 V; 1 V / 4 kΩ = 0,25 mA, đúng bằng I<sub>a</sub>.",
        mistake: "Thấy kết quả −1 V rồi cho rằng “mã đang là số âm”. Không phải: dấu trừ chỉ do mạch đảo.",
      }),
      p("<strong>Tóm ý:</strong> op-amp đảo biến tổng dòng I<sub>a</sub> thành điện áp V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub>; nút (−) là “đất ảo” nên các nhánh không ảnh hưởng lẫn nhau."),

      // --- 3B: cấu tạo ---
      el("h3", { text: "B. Cấu tạo mạch và dòng của từng nhánh" }),
      p(
        "Mỗi bit điều khiển một <strong>công tắc hai vị trí</strong>: bit = 1 nối đầu nhánh lên V<sub>REF</sub>, bit = 0 nối xuống mass. Bốn nhánh có điện trở <strong>R, 2R, 4R, 8R</strong> (b₃ dùng R, b₀ dùng 8R) và cùng gặp nhau tại nút (−) của op-amp. Hình dưới vẽ mạch với mã 1011 (V<sub>REF</sub> = 8 V, R = 10 kΩ, R<sub>F</sub> = 5 kΩ).",
      ),
      el("div", { class: "card", style: { padding: "10px", marginBottom: "8px" } }, [
        circuitSvg({ code: 11, vref: 8, rf: 5000 }),
        el("div", { class: "small text-3", style: { textAlign: "center" }, html: "Hình 1: mạch DAC điện trở trọng số 4 bit với mã 1011. Nhánh có dòng được tô màu; dây càng dày, dòng càng lớn." }),
      ]),
      p("<strong>Theo dòng điện đi qua mạch:</strong>"),
      el("ol", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Bit = 1: công tắc nối lên V<sub>REF</sub>. Dòng đi từ V<sub>REF</sub> qua điện trở của nhánh, đổ vào nút (−), rồi qua R<sub>F</sub> ra ngõ ra." }),
        el("li", {
          html: "Bit = 0: công tắc nối xuống mass. Một đầu điện trở ở 0 V, đầu kia là nút (−) cũng ≈ 0 V (đất ảo). Hai đầu <strong>cùng điện áp</strong> thì điện áp trên điện trở bằng 0, nên <strong>không có dòng</strong>. Nhánh “tắt” không làm hỏng các nhánh còn lại.",
        }),
        el("li", { html: "Các dòng cùng đổ vào một nút nên <strong>cộng</strong> lại với nhau (định luật dòng điện tại nút)." }),
      ]),
      p("Khi bit = 1, nhánh có điện áp V<sub>REF</sub> đặt trên điện trở của nó, nên theo định luật Ohm:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", textAlign: "center", fontSize: "15px" } }, [
        el("div", { html: "I₃ = b₃ · V<sub>REF</sub> / R" }),
        el("div", { html: "I₂ = b₂ · V<sub>REF</sub> / (2R)" }),
        el("div", { html: "I₁ = b₁ · V<sub>REF</sub> / (4R)" }),
        el("div", { html: "I₀ = b₀ · V<sub>REF</sub> / (8R)" }),
      ]),
      p("Ở đây b<sub>i</sub> là giá trị của bit (0 hoặc 1): b<sub>i</sub> = 0 làm dòng của nhánh đó bằng 0."),
      exampleCard("Ví dụ minh hoạ 3: dòng từng nhánh với mã 0101", {
        given: "V<sub>REF</sub> = 5 V, R = 10 kΩ (nên 2R = 20 kΩ, 4R = 40 kΩ, 8R = 80 kΩ). Mã b₃b₂b₁b₀ = 0101. Tính dòng từng nhánh.",
        steps: [
          ["b₃ = 0 ⇒ nhánh R nối mass ⇒ I₃ = <strong>0</strong>. b₁ = 0 ⇒ nhánh 4R nối mass ⇒ I₁ = <strong>0</strong>.", "Bit bằng 0 thì hai đầu điện trở cùng 0 V, không có dòng."],
          ["b₂ = 1 ⇒ I₂ = 5 V / 20 kΩ = <strong>0,25 mA</strong>.", "Bit bằng 1 nên đặt cả V<sub>REF</sub> = 5 V lên điện trở 2R = 20 kΩ."],
          ["b₀ = 1 ⇒ I₀ = 5 V / 80 kΩ = <strong>0,0625 mA</strong>.", "Tương tự, nhưng điện trở 8R = 80 kΩ rất lớn nên dòng rất nhỏ."],
        ],
        result: "I₃ = 0; I₂ = 0,25 mA; I₁ = 0; I₀ = 0,0625 mA.",
        check: "Tỉ lệ I₂ : I₀ = 0,25 : 0,0625 = 4 : 1, đúng bằng tỉ lệ trọng số 4 : 1 của b₂ và b₀.",
        mistake: "Tính dòng cho cả nhánh có bit = 0. Nhánh đó nối mass nên dòng bằng 0, dù điện trở của nó nhỏ.",
      }),
      branchCard(5, 5, 10000),
      p("<strong>Tóm ý:</strong> mỗi nhánh cho dòng V<sub>REF</sub> / (điện trở của nó) nếu bit = 1, và 0 nếu bit = 0; dòng của b₃ : b₂ : b₁ : b₀ là 8 : 4 : 2 : 1."),

      // --- 3C: cộng dòng, công thức ---
      el("h3", { text: "C. Cộng các dòng và công thức điện áp ra" }),
      p("Dòng tổng chảy vào nút (−) là tổng bốn dòng nhánh. Ta quy đồng về mẫu chung <strong>8R</strong>:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", fontSize: "14px", overflowX: "auto" } }, [
        el("div", { html: "I<sub>a</sub> = I₃ + I₂ + I₁ + I₀" }),
        el("div", { html: "&nbsp;&nbsp;&nbsp;= b₃·V<sub>REF</sub>/R + b₂·V<sub>REF</sub>/(2R) + b₁·V<sub>REF</sub>/(4R) + b₀·V<sub>REF</sub>/(8R)" }),
        el("div", { html: "&nbsp;&nbsp;&nbsp;= (8b₃ + 4b₂ + 2b₁ + b₀) · V<sub>REF</sub> / (8R)" }),
        el("div", { html: "&nbsp;&nbsp;&nbsp;= <strong>N · V<sub>REF</sub> / (8R)</strong>" }),
      ]),
      p(
        "Vì sao được? Vì V<sub>REF</sub>/R = 8·V<sub>REF</sub>/(8R), V<sub>REF</sub>/(2R) = 4·V<sub>REF</sub>/(8R), V<sub>REF</sub>/(4R) = 2·V<sub>REF</sub>/(8R), còn V<sub>REF</sub>/(8R) giữ nguyên. Rồi 8b₃ + 4b₂ + 2b₁ + b₀ chính là <strong>giá trị thập phân N</strong> của mã (trọng số vị trí của số nhị phân, bài 07).",
      ),
      p("Cho dòng này đi qua R<sub>F</sub> ở op-amp đảo:"),
      el("div", { class: "card mono", style: { padding: "12px", lineHeight: "2", textAlign: "center", fontSize: "16px", background: COLORS.successBg } }, [
        el("div", { html: "V<sub>a</sub> = −I<sub>a</sub> · R<sub>F</sub> = −N · (R<sub>F</sub> / 8R) · V<sub>REF</sub>" }),
        el("div", { html: "SS = R<sub>F</sub> · V<sub>REF</sub> / (8R)" }),
      ]),
      p("Ghi nhớ: SS (bước nhảy) luôn viết là số dương; dấu trừ nằm ở V<sub>a</sub>. Ta thấy lại đúng công thức của bài trước: độ lớn |V<sub>a</sub>| = N · SS."),
      exampleCard("Ví dụ minh hoạ 4: từ dòng nhánh đến điện áp ra", {
        given: "Tiếp tục Ví dụ 3 (V<sub>REF</sub> = 5 V, R = 10 kΩ, mã 0101) và chọn R<sub>F</sub> = 10 kΩ. Tính I<sub>a</sub>, V<sub>a</sub>, SS.",
        steps: [
          ["I<sub>a</sub> = I₃ + I₂ + I₁ + I₀ = 0 + 0,25 + 0 + 0,0625 = <strong>0,3125 mA</strong>.", "Các dòng nhánh cùng đổ vào nút (−) nên cộng lại."],
          ["V<sub>a</sub> = −I<sub>a</sub> · R<sub>F</sub> = −0,3125 mA × 10 kΩ = <strong>−3,125 V</strong>.", "Mọi dòng I<sub>a</sub> đều đi qua R<sub>F</sub> (đất ảo)."],
          ["SS = R<sub>F</sub> · V<sub>REF</sub> / (8R) = 10 kΩ × 5 V / 80 kΩ = <strong>0,625 V</strong>.", "Đây là điện áp ứng với mã 0001 (chỉ b₀ = 1)."],
        ],
        result: "I<sub>a</sub> = 0,3125 mA; V<sub>a</sub> = −3,125 V; SS = 0,625 V.",
        check: "Cách khác: N = 0101₂ = 5, nên |V<sub>a</sub>| = N · SS = 5 × 0,625 = 3,125 V, khớp với −3,125 V ở trên.",
        mistake: "Quên đổi mã sang N, hoặc quên dấu trừ. Mã 0101 không phải “một trăm lẻ một”: N = 5.",
      }),
      p("<strong>Tóm ý:</strong> mạch cho V<sub>a</sub> = −N · SS với SS = R<sub>F</sub>·V<sub>REF</sub>/(8R): đúng DAC của bài trước, chỉ thêm dấu trừ của mạch đảo."),

      // --- 3D: R_F đổi thang ---
      el("h3", { html: "D. Dùng R<sub>F</sub> để đổi thang đo" }),
      p(
        "Trong SS = R<sub>F</sub>·V<sub>REF</sub>/(8R), điện trở R<sub>F</sub> nằm ở tử số. Vậy <strong>tăng R<sub>F</sub> thì SS tăng</strong>, điện áp ra lớn hơn; giảm R<sub>F</sub> thì điện áp ra nhỏ lại. Tỉ lệ giữa các mức không đổi, chỉ cả thang bị phóng to hoặc thu nhỏ. Hai lựa chọn thường gặp:",
      ),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { html: "R<sub>F</sub> = R" }),
          el("div", { class: "mono", style: { marginTop: "4px" }, html: "SS = V<sub>REF</sub> / 8" }),
        ]),
        el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
          el("strong", { html: "R<sub>F</sub> = R / 2" }),
          el("div", { class: "mono", style: { marginTop: "4px" }, html: "SS = V<sub>REF</sub> / 16" }),
        ]),
      ]),
      p(
        "<strong>Có giới hạn:</strong> điện áp ngõ ra của op-amp không thể vượt quá điện áp nguồn nuôi của nó. Với nguồn ±15 V, ngõ ra chỉ đạt khoảng ±13 V (con số này tuỳ loại op-amp). Nếu công thức đòi hỏi lớn hơn, ngõ ra bị “kẹp” ở mức tối đa; ta nói op-amp <strong>bão hoà</strong> (saturation), và DAC cho kết quả sai.",
      ),
      exampleCard("Ví dụ minh hoạ 5: đổi R<sub>F</sub> làm thang đo đổi theo", {
        given: "V<sub>REF</sub> = 6 V, R = 10 kΩ, mã 1111. Tính V<sub>a</sub> khi (a) R<sub>F</sub> = R = 10 kΩ; (b) R<sub>F</sub> = R/2 = 5 kΩ.",
        steps: [
          ["Mã 1111 ⇒ N = 8 + 4 + 2 + 1 = <strong>15</strong>.", "Đổi mã sang thập phân trước khi áp dụng công thức."],
          ["(a) SS = 10 kΩ × 6 V / 80 kΩ = 0,75 V ⇒ V<sub>a</sub> = −15 × 0,75 = <strong>−11,25 V</strong>.", "Dùng SS = R<sub>F</sub>·V<sub>REF</sub>/(8R) với R<sub>F</sub> = 10 kΩ."],
          ["(b) SS = 5 kΩ × 6 V / 80 kΩ = 0,375 V ⇒ V<sub>a</sub> = −15 × 0,375 = <strong>−5,625 V</strong>.", "R<sub>F</sub> giảm một nửa nên SS và V<sub>a</sub> cũng giảm một nửa."],
        ],
        result: "(a) −11,25 V; (b) −5,625 V (bằng một nửa).",
        check: "Dòng tổng của mã 1111 là I<sub>a</sub> = 15 × 6 V / 80 kΩ = 1,125 mA (không phụ thuộc R<sub>F</sub>). Nhân R<sub>F</sub>: 1,125 mA × 10 kΩ = 11,25 V; 1,125 mA × 5 kΩ = 5,625 V. Khớp cả hai.",
        mistake: "Nghĩ rằng đổi R<sub>F</sub> làm thay đổi dòng các nhánh. Dòng nhánh chỉ phụ thuộc V<sub>REF</sub> và R; R<sub>F</sub> chỉ quyết định “mỗi mA ứng với bao nhiêu vôn”.",
      }),
      exampleCard("Ví dụ minh hoạ 6: R<sub>F</sub> quá lớn làm op-amp bão hoà", {
        given: "V<sub>REF</sub> = 8 V, R = 10 kΩ, R<sub>F</sub> = 10 kΩ, nguồn op-amp ±15 V (ngõ ra tối đa khoảng 13 V). Với mã 1100, 1110 và 1111, mạch cho điện áp bao nhiêu? Sửa thế nào?",
        steps: [
          ["SS = 10 kΩ × 8 V / 80 kΩ = <strong>1 V</strong>.", "Dùng SS = R<sub>F</sub>·V<sub>REF</sub>/(8R)."],
          ["Mã 1100: N = 12 ⇒ V<sub>a</sub> = −12 V. Mã 1110: N = 14 ⇒ −14 V. Mã 1111: N = 15 ⇒ −15 V.", "V<sub>a</sub> = −N · SS với N lần lượt là 12, 14, 15."],
          ["−12 V còn trong giới hạn 13 V nên đúng. −14 V và −15 V vượt quá nên ngõ ra thực tế bị kẹp ở khoảng <strong>−13 V</strong>: hai mã khác nhau cho cùng một điện áp, DAC sai.", "Op-amp không thể đưa ngõ ra vượt nguồn nuôi."],
          ["Sửa: giảm R<sub>F</sub> xuống 5 kΩ ⇒ SS = 0,5 V ⇒ FS = 15 × 0,5 = 7,5 V, nằm gọn trong 13 V.", "Giảm R<sub>F</sub> thu nhỏ thang đo."],
        ],
        result: "Với R<sub>F</sub> = 10 kΩ: mã 1100 cho −12 V, nhưng 1110 và 1111 bị kẹp ở khoảng −13 V. Với R<sub>F</sub> = 5 kΩ, toàn thang chỉ tới −7,5 V.",
        check: "Mã lớn nhất cho |V<sub>a</sub>| = 15 × SS. Điều kiện không bão hoà: 15 × SS ≤ 13 V ⇒ SS ≤ 0,867 V. SS = 0,5 V thoả, SS = 1 V thì không.",
        mistake: "Chọn R<sub>F</sub> thật lớn để “điện áp ra lớn cho đẹp”. Mã cao sẽ bị kẹp và mất thông tin.",
      }),
      p("<strong>Tóm ý:</strong> R<sub>F</sub> điều khiển SS (thang đo), nhưng |V<sub>a</sub>| tối đa phải nằm trong giới hạn nguồn của op-amp."),

      // --- 3E: n bit ---
      el("h3", { text: "E. Tổng quát cho n bit" }),
      p(
        "Với DAC n bit, quy tắc vẫn vậy: bit MSB dùng điện trở R, mỗi bit kế tiếp dùng điện trở gấp đôi bit trước, nên bit LSB dùng <strong>2<sup>n−1</sup>·R</strong>. Mẫu chung của phép cộng dòng là 2<sup>n−1</sup>·R thay cho 8R:",
      ),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "15px", overflowX: "auto" } }, [
        el("div", { html: "V<sub>a</sub> = −N · R<sub>F</sub> · V<sub>REF</sub> / (2<sup>n−1</sup> · R)" }),
        el("div", { class: "small text-3", style: { marginTop: "4px" }, html: "(n = 4: 2³ = 8, trở về công thức trên)" }),
      ]),
      exampleCard("Ví dụ minh hoạ 7: DAC 6 bit", {
        given: "DAC 6 bit điện trở trọng số, R = 10 kΩ ở bit MSB (b₅), V<sub>REF</sub> = 8 V, R<sub>F</sub> = 10 kΩ. Liệt kê điện trở của sáu bit, rồi tính V<sub>a</sub> với mã 101101.",
        steps: [
          ["Điện trở: b₅: 10 kΩ; b₄: 20 kΩ; b₃: 40 kΩ; b₂: 80 kΩ; b₁: 160 kΩ; b₀: <strong>320 kΩ</strong> (= 2⁵ × 10 kΩ).", "Mỗi bit sau gấp đôi bit trước; LSB là điện trở thứ sáu, gấp 2⁵ = 32 lần R."],
          ["N = 101101₂ = 32 + 8 + 4 + 1 = <strong>45</strong>.", "Các bit bằng 1 là b₅, b₃, b₂, b₀ nên trọng số là 32, 8, 4, 1."],
          ["SS = R<sub>F</sub> · V<sub>REF</sub> / (2⁵ · R) = 10 kΩ × 8 V / 320 kΩ = <strong>0,25 V</strong>.", "Dùng công thức n bit với n = 6, 2<sup>n−1</sup> = 32."],
          ["V<sub>a</sub> = −45 × 0,25 V = <strong>−11,25 V</strong>.", "V<sub>a</sub> = −N · SS."],
        ],
        result: "Điện trở 10k, 20k, 40k, 80k, 160k, 320k; mã 101101 cho V<sub>a</sub> = −11,25 V.",
        check: "Cộng dòng nhánh: b₅ → 8 V/10 kΩ = 0,8 mA; b₃ → 8 V/40 kΩ = 0,2 mA; b₂ → 8 V/80 kΩ = 0,1 mA; b₀ → 8 V/320 kΩ = 0,025 mA. Tổng 1,125 mA; × R<sub>F</sub> = 10 kΩ cho 11,25 V, khớp.",
        mistake: "Dùng 8R làm mẫu chung cho cả 6 bit. Mẫu 8R chỉ đúng với n = 4; với n = 6 phải dùng 32R.",
      }),

      // --- 3F: nhược điểm ---
      el("h3", { text: "F. Vì sao loại DAC này ít được dùng?" }),
      p("Mạch trên đúng về nguyên lý, nhưng khi số bit tăng thì có hai trở ngại lớn:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "1. Dải điện trở quá rộng" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Điện trở LSB lớn hơn điện trở MSB tới 2<sup>n−1</sup> lần. Khó chế tạo hàng chục giá trị khác nhau trên cùng một vi mạch." }),
        ]),
        el("div", { class: "card card-soft-peach", style: { padding: "12px" } }, [
          el("strong", { text: "2. Yêu cầu độ chính xác rất cao" }),
          el("p", { class: "small", style: { marginBottom: 0 }, html: "Nhánh MSB mang dòng bằng 2<sup>n−1</sup> lần nhánh LSB. Sai số nhỏ (tính theo phần trăm) ở nhánh MSB đã có thể lớn hơn cả dòng của nhánh LSB." }),
        ]),
      ]),
      exampleCard("Ví dụ minh hoạ 8: điện trở LSB và lỗi 1 % ở MSB", {
        given: "DAC 8 bit điện trở trọng số, điện trở MSB là 10 kΩ. (a) Điện trở LSB là bao nhiêu? Với DAC 12 bit thì sao? (b) Điện trở MSB bị sai +1 % (lớn hơn 1 %), các điện trở khác chuẩn. So sánh dòng của mã 01111111 (N = 127) và 10000000 (N = 128); lấy <strong>1 LSB</strong> = dòng của nhánh LSB làm đơn vị.",
        steps: [
          ["(a) 8 bit: 2⁷ × 10 kΩ = <strong>1,28 MΩ</strong>. 12 bit: 2¹¹ × 10 kΩ = <strong>20,48 MΩ</strong>.", "LSB dùng điện trở 2<sup>n−1</sup>·R."],
          ["(b) Dòng MSB lý tưởng = 128 LSB (vì điện trở MSB nhỏ hơn 128 lần). Điện trở lớn hơn 1 % ⇒ dòng nhỏ đi 1,01 lần ⇒ 128 / 1,01 ≈ <strong>126,73 LSB</strong>.", "Dòng tỉ lệ nghịch với điện trở."],
          ["Mã 10000000 chỉ có MSB: dòng ≈ 126,73 LSB. Mã 01111111 có b₆…b₀ đều chuẩn: 64 + 32 + 16 + 8 + 4 + 2 + 1 = <strong>127 LSB</strong>.", "Mỗi nhánh còn lại vẫn đúng giá trị lý tưởng."],
          ["126,73 &lt; 127: khi mã tăng từ 127 lên 128, điện áp ra lại <strong>giảm</strong> ≈ 0,27 LSB thay vì tăng 1 LSB.", "So sánh trực tiếp hai tổng dòng."],
        ],
        result: "LSB 8 bit = 1,28 MΩ, LSB 12 bit = 20,48 MΩ. Sai 1 % ở MSB làm đầu ra đi sai thứ tự giữa mã 127 và 128.",
        check: "Sai số dòng MSB = 128 − 126,73 ≈ 1,27 LSB (xấp xỉ 128 × 1 % = 1,28 LSB), lớn hơn 1 LSB. Muốn sai số MSB nhỏ hơn 1 LSB, điện trở MSB phải chính xác hơn 1/128 ≈ 0,78 %.",
        mistake: "Cho rằng “sai 1 % là rất nhỏ, không ảnh hưởng”. Với nhánh nặng gấp 128 lần LSB thì 1 % đã lớn hơn một bước.",
      }),
      p("Vì vậy các vi mạch DAC thực tế thường dùng thang <strong>R/2R</strong> (bài kế tiếp), chỉ cần hai giá trị điện trở."),
      p("<strong>Tóm ý:</strong> điện trở trọng số nhị phân đúng về nguyên lý nhưng cần dải điện trở rộng và rất chính xác ở các bit cao."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: một mạch, nhiều mã",
      p(
        "Ta chốt một mạch cụ thể và cho nó nhận vài mã khác nhau: <strong>V<sub>REF</sub> = 8 V, R = 10 kΩ</strong> (nên các điện trở nhánh là 10 kΩ, 20 kΩ, 40 kΩ, 80 kΩ) và <strong>R<sub>F</sub> = 5 kΩ</strong>. Theo công thức, SS = 5 kΩ × 8 V / 80 kΩ = 0,5 V.",
      ),
      exampleCard("Ví dụ minh hoạ 9: tính V<sub>a</sub> cho các mã 1011, 0110 và 1111", {
        given: "Mạch như trên. Tính dòng từng nhánh, I<sub>a</sub> và V<sub>a</sub> cho mã 1011. Sau đó cho mã 0110 và 1111.",
        steps: [
          [
            "<strong>Bước 1, dòng từng nhánh khi bit = 1:</strong> I₃ = 8 V/10 kΩ = 0,8 mA; I₂ = 8 V/20 kΩ = 0,4 mA; I₁ = 8 V/40 kΩ = 0,2 mA; I₀ = 8 V/80 kΩ = 0,1 mA.",
            "Định luật Ohm cho từng nhánh; bit = 0 thì dòng của nhánh đó bằng 0.",
          ],
          [
            "<strong>Bước 2, mã 1011:</strong> các bit bằng 1 là b₃, b₁, b₀ nên I<sub>a</sub> = 0,8 + 0,2 + 0,1 = <strong>1,1 mA</strong>.",
            "Chỉ cộng dòng của các nhánh đang nối lên V<sub>REF</sub>.",
          ],
          [
            "<strong>Bước 3:</strong> V<sub>a</sub> = −1,1 mA × 5 kΩ = <strong>−5,5 V</strong>.",
            "V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub>; mA × kΩ cho ra V.",
          ],
          [
            "<strong>Bước 4, thêm hai mã:</strong> 0110 ⇒ I<sub>a</sub> = 0,4 + 0,2 = 0,6 mA ⇒ V<sub>a</sub> = <strong>−3,0 V</strong>. 1111 ⇒ I<sub>a</sub> = 0,8 + 0,4 + 0,2 + 0,1 = 1,5 mA ⇒ V<sub>a</sub> = <strong>−7,5 V</strong>.",
            "Cùng cách làm: cộng dòng các nhánh có bit 1, rồi nhân R<sub>F</sub>. Mã 1111 là mã lớn nhất nên −7,5 V là toàn giai (FS) của mạch này.",
          ],
        ],
        result: "1011 ⇒ I<sub>a</sub> = 1,1 mA, V<sub>a</sub> = −5,5 V; 0110 ⇒ −3,0 V; 1111 ⇒ −7,5 V (FS).",
        check: "Dùng công thức: SS = 0,5 V. 1011₂ = 11 ⇒ −11 × 0,5 = −5,5 V. 0110₂ = 6 ⇒ −3,0 V. 1111₂ = 15 ⇒ −7,5 V = −(2⁴ − 1) × SS. Cả ba khớp với cách cộng dòng.",
        mistake: "Cộng nhầm các dòng của mọi nhánh rồi mới “trừ đi” nhánh bit 0. Cách đúng: chỉ cộng dòng của nhánh có bit = 1.",
      }),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Tự thử: " }),
        el("span", { html: "với đúng mạch này, mã <strong>0011</strong> cho V<sub>a</sub> bằng bao nhiêu? Hãy tự cộng dòng trước." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { text: "Xem đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
          el("div", { class: "small", style: { paddingTop: "6px" }, html: "Các bit bằng 1 là b₁ và b₀: I<sub>a</sub> = 0,2 + 0,1 = 0,3 mA ⇒ V<sub>a</sub> = −0,3 mA × 5 kΩ = <strong>−1,5 V</strong>. Kiểm tra: N = 3, 3 × 0,5 = 1,5 V." }),
        ]),
      ]),
      p("Để thấy toàn cảnh, đây là bảng và đồ thị của <strong>cả 16 mã</strong> với cùng mạch (số liệu tính bằng đúng công thức của bài):"),
      allCodesTable(8, 10000, 5000),
      stairCard(8, 10000, 5000),
      el("div", { class: "card card-soft-butter", style: { padding: "14px", marginTop: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: bàn trộn âm thanh (mixer)", style: { marginTop: 0 } }),
        el("p", {
          html: "Trong nhiều bàn trộn âm, mỗi kênh (micro, đàn, nhạc nền) đi qua <strong>một điện trở riêng</strong> vào nút (−) của một op-amp mắc đảo: đúng mạch của bài này. Op-amp cộng dòng của các kênh lại và cho ra một tín hiệu chung.",
        }),
        el("ul", { style: { lineHeight: "1.7", marginBottom: "6px" } }, [
          el("li", { html: "<strong>Điện trở của kênh chọn âm lượng.</strong> Với R<sub>F</sub> = R = 10 kΩ, tín hiệu 1 V qua điện trở R được khuếch đại −1 lần, còn tín hiệu 1 V qua điện trở 8R = 80 kΩ chỉ còn −0,125 lần (tức 1/8)." }),
          el("li", { html: "<strong>Nhờ đất ảo, các kênh không ảnh hưởng lẫn nhau.</strong> Nút (−) luôn ≈ 0 V nên dòng của kênh này không phụ thuộc kênh kia. Nếu không có đất ảo, bật thêm một kênh sẽ làm thay đổi điện áp tại nút chung và làm méo các kênh còn lại." }),
          el("li", { html: "DAC điện trở trọng số là một “bàn trộn” mà mỗi kênh chỉ có hai trạng thái bật/tắt, với độ to 8 : 4 : 2 : 1." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> hai kênh cùng đưa vào 1 V, một kênh qua R và một kênh qua 8R (R<sub>F</sub> = R). Điện áp ra là bao nhiêu? Đáp án: −(1 + 0,125) = −1,125 V, vì 8 : 1 là đúng tỉ lệ hai bit b₃ và b₀." }),
      ]),
      p("<strong>Tóm ý:</strong> cách làm luôn là: dòng từng nhánh ⇒ cộng các nhánh có bit 1 ⇒ nhân R<sub>F</sub> và đổi dấu; có thể kiểm tra lại bằng V<sub>a</sub> = −N · SS."),
    ),
  );

  // ===== 5. Minh hoạ tương tác =====
  container.appendChild(
    section(
      "Minh hoạ tương tác: mạch điện trở trọng số",
      p(
        "<strong>Dự đoán trước, rồi thử:</strong> bấm vào công tắc trên hình (hoặc nút b₃…b₀ bên phải) để đổi bit. Hãy đoán I<sub>a</sub> và V<sub>a</sub> trước khi nhìn kết quả. Dây có dòng được tô màu; dây càng dày thì dòng càng lớn, bạn sẽ thấy tỉ lệ 8 : 4 : 2 : 1. Kéo thanh trượt V<sub>REF</sub> và R<sub>F</sub> để xem thang đo thay đổi, và để ý khi nào op-amp bão hoà.",
      ),
      dacWidget(),
      el("div", { class: "card card-soft-lavender", style: { padding: "12px", marginTop: "10px" } }, [
        el("strong", { text: "Thử thách: " }),
        el("span", { html: "đặt V<sub>REF</sub> = 8 V, R<sub>F</sub> = 5 kΩ. Hãy chọn mã để có V<sub>a</sub> = −4,0 V, rồi tìm mã cho V<sub>a</sub> = −6,5 V." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { text: "Xem đáp án", style: { cursor: "pointer", fontWeight: "600" } }),
          el("div", { class: "small", style: { paddingTop: "6px" }, html: "SS = 0,5 V. −4,0 V ⇒ N = 4,0 / 0,5 = 8 ⇒ mã <strong>1000</strong> (chỉ b₃ = 1). −6,5 V ⇒ N = 13 ⇒ mã <strong>1101</strong> (8 + 4 + 1). Kiểm tra: 13 × 0,5 = 6,5 V." }),
        ]),
      ]),
      el("h3", { text: "Lỗi thường gặp", style: { marginTop: "18px" } }),
      el("div", { class: "grid grid-2" }, [
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❶ Gắn điện trở nhỏ nhất cho LSB", style: { marginTop: 0 } }),
          el("p", { html: "Ngược lại mới đúng: MSB cần dòng lớn nhất nên dùng điện trở <strong>nhỏ nhất</strong> (R); LSB dùng điện trở <strong>lớn nhất</strong> (8R với 4 bit)." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❷ Quên dấu trừ, hoặc hiểu “mã âm”", style: { marginTop: 0 } }),
          el("p", { html: "Dấu trừ của V<sub>a</sub> là do op-amp mắc đảo. Mã vẫn là số không dấu." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { text: "❸ Sai đơn vị khi nhân", style: { marginTop: 0 } }),
          el("p", { html: "mA × kΩ = V (rất tiện). Đừng lẫn A với mA: 0,8 mA = 0,0008 A = 800 µA. Widget hiển thị theo µA/mA bằng cách tự chọn tiền tố." }),
        ]),
        el("div", { class: "card card-soft-peach" }, [
          el("h3", { html: "❹ Đặt R<sub>F</sub> quá lớn", style: { marginTop: 0 } }),
          el("p", { html: "|V<sub>a</sub>| vượt quá giới hạn nguồn của op-amp (khoảng 13 V với nguồn ±15 V) làm mã cao bị kẹp, DAC cho cùng một điện áp với nhiều mã." }),
        ]),
      ]),
    ),
  );

  // ===== 6. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("dac-binary-weighted", [
      {
        prompt: "Trong DAC 4 bit điện trở trọng số, bit b₀ (LSB) nối qua điện trở nào?",
        options: [{ label: "R" }, { label: "2R" }, { label: "4R" }, { label: "8R" }],
        answer: 3,
        hint: "LSB có dòng nhỏ nhất.",
        explanation: "Dòng nhỏ nhất ⇒ điện trở lớn nhất. Nhánh b₃ dùng R, b₂ dùng 2R, b₁ dùng 4R và b₀ dùng 8R.",
      },
      {
        prompt: "Với V<sub>REF</sub> = 8 V, R = 10 kΩ, R<sub>F</sub> = 5 kΩ, mã 0100 cho V<sub>a</sub> bằng bao nhiêu?",
        options: [{ label: "−4,0 V" }, { label: "−2,0 V" }, { label: "−0,5 V" }, { label: "+2,0 V" }],
        answer: 1,
        hint: "Chỉ nhánh 2R (bit b₂) có dòng.",
        explanation: "I = 8 V / 20 kΩ = 0,4 mA; V<sub>a</sub> = −0,4 mA × 5 kΩ = −2,0 V. (Kiểm tra: N = 4, SS = 0,5 V ⇒ −2,0 V.)",
      },
      {
        prompt: "Vì sao điện áp ra V<sub>a</sub> của mạch trong bài mang dấu âm?",
        options: [{ label: "Vì mã nhị phân là số âm" }, { label: "Vì op-amp được mắc đảo" }, { label: "Vì V<sub>REF</sub> là điện áp âm" }, { label: "Vì điện trở quá lớn" }],
        answer: 1,
        hint: "Xem công thức V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub>.",
        explanation: "Dòng chảy từ nút (−) ở 0 V qua R<sub>F</sub> tới ngõ ra nên ngõ ra thấp hơn 0 V. Đó là đặc điểm của mạch đảo, không liên quan mã hay V<sub>REF</sub>.",
      },
      {
        prompt: "Giữ nguyên mạch (V<sub>REF</sub> = 8 V, R = 10 kΩ) nhưng tăng R<sub>F</sub> từ 5 kΩ lên 10 kΩ. Mã 1011 cho V<sub>a</sub> bằng bao nhiêu?",
        options: [{ label: "−5,5 V" }, { label: "−11 V" }, { label: "−15 V" }, { label: "−22 V" }],
        answer: 1,
        hint: "SS tăng gấp đôi.",
        explanation: "SS = 10 kΩ × 8 V / 80 kΩ = 1 V; N = 11 ⇒ V<sub>a</sub> = −11 V. Vẫn trong khả năng op-amp (khoảng ±13 V), nên không bão hoà.",
      },
    ]),
  );

  // ===== 7. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (cơ bản)",
        "Dùng mạch của bài (V<sub>REF</sub> = 8 V, R = 10 kΩ, R<sub>F</sub> = 5 kΩ). Tính I<sub>a</sub> và V<sub>a</sub> cho mã 0011 và mã 1001.",
        [
          "Dòng khi bit = 1: b₃ → 0,8 mA; b₂ → 0,4 mA; b₁ → 0,2 mA; b₀ → 0,1 mA.",
          "Chỉ cộng dòng của các bit bằng 1, rồi nhân với R<sub>F</sub> = 5 kΩ và đổi dấu.",
        ],
        "Mã 0011: I<sub>a</sub> = 0,2 + 0,1 = <strong>0,3 mA</strong> ⇒ V<sub>a</sub> = <strong>−1,5 V</strong>. Mã 1001: I<sub>a</sub> = 0,8 + 0,1 = <strong>0,9 mA</strong> ⇒ V<sub>a</sub> = <strong>−4,5 V</strong>. Kiểm tra: N = 3 và 9, SS = 0,5 V ⇒ 1,5 V và 4,5 V.",
      ),
      exercise(
        "Bài 2 (chọn điện trở hồi tiếp)",
        "V<sub>REF</sub> = 8 V, R = 10 kΩ. Chọn R<sub>F</sub> để mã 1111 cho V<sub>a</sub> = −3,0 V. Khi đó SS bằng bao nhiêu?",
        [
          "Dòng tổng của mã 1111 là I<sub>a</sub> = 0,8 + 0,4 + 0,2 + 0,1 = 1,5 mA (không phụ thuộc R<sub>F</sub>).",
          "R<sub>F</sub> = |V<sub>a</sub>| / I<sub>a</sub> = 3 V / 1,5 mA.",
        ],
        "R<sub>F</sub> = 3 V / 1,5 mA = <strong>2 kΩ</strong>. Khi đó SS = 2 kΩ × 8 V / 80 kΩ = <strong>0,2 V</strong>. Kiểm tra: 15 × 0,2 = 3,0 V.",
      ),
      exercise(
        "Bài 3 (thiết kế)",
        "Thiết kế DAC 6 bit điện trở trọng số, điện trở của MSB là R = 10 kΩ. Liệt kê sáu điện trở, và tính tỉ số điện trở LSB / điện trở MSB.",
        [
          "Mỗi bit sau dùng điện trở gấp đôi bit trước.",
          "LSB là bit thứ sáu, tức gấp đôi năm lần: 2⁵.",
        ],
        "Điện trở từ MSB đến LSB: <strong>10 kΩ, 20 kΩ, 40 kΩ, 80 kΩ, 160 kΩ, 320 kΩ</strong>. Tỉ số LSB / MSB = 320 / 10 = <strong>32</strong> = 2<sup>6−1</sup>.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao DAC điện trở trọng số ít được dùng khi số bit lớn, ví dụ 8 hoặc 12 bit? Nêu hai lý do, mỗi lý do kèm con số minh hoạ.",
        [
          "Tính điện trở LSB của DAC 12 bit nếu điện trở MSB là 10 kΩ (2048 × 10 kΩ).",
          "Trong DAC 8 bit, dòng MSB gấp bao nhiêu lần dòng LSB? Nếu điện trở MSB sai 1 % thì dòng MSB sai khoảng bao nhiêu LSB?",
        ],
        "<strong>Lý do 1:</strong> dải giá trị điện trở quá rộng. DAC 12 bit cần điện trở LSB = 2048 × 10 kΩ = 20,48 MΩ, lớn gấp 2048 lần điện trở MSB; rất khó chế tạo nhiều giá trị chênh nhau lớn như vậy trên một chip. <strong>Lý do 2:</strong> yêu cầu chính xác quá cao. Ở DAC 8 bit, dòng MSB gấp 128 lần dòng LSB, nên điện trở MSB sai 1 % làm dòng MSB lệch khoảng 1,28 LSB, lớn hơn một bước và làm đầu ra đi sai thứ tự (ví dụ lúc mã tăng từ 127 lên 128 mà điện áp lại giảm).",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Điện trở <strong>R, 2R, 4R, 8R</strong> đặt dưới cùng V<sub>REF</sub> tạo dòng có trọng số <strong>8 : 4 : 2 : 1</strong>; bit = 0 thì nhánh nối mass và không có dòng.",
        "Op-amp mắc đảo cộng các dòng tại nút (−) (đất ảo): <strong>V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub> = −N·R<sub>F</sub>·V<sub>REF</sub>/(8R)</strong> với 4 bit, tức V<sub>a</sub> = −N · SS. Dấu trừ do mạch đảo.",
        "R<sub>F</sub> chỉnh thang đo: SS = R<sub>F</sub>·V<sub>REF</sub>/(8R); nhưng |V<sub>a</sub>| phải nằm trong giới hạn nguồn của op-amp (khoảng 13 V với nguồn ±15 V).",
        "Ví dụ thực tế: mạch cộng op-amp của bàn trộn âm; DAC là “bàn trộn” bật/tắt các kênh có độ to 8 : 4 : 2 : 1.",
        "Nhược điểm: dải điện trở rất rộng (2<sup>n−1</sup> lần) và phải rất chính xác ở các bit cao. <strong>Bài tiếp theo</strong> (DAC thang điện trở R/2R) giải quyết bằng cách chỉ dùng hai giá trị điện trở R và 2R.",
      ]),
    ),
  );
}

// ============================================================================
// Presentation helpers
// ============================================================================

// Worked-example card: given -> steps (action + why) -> result/check hidden in <details>.
function exampleCard(title, { given, steps, result, check, mistake }) {
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: title, style: { marginTop: 0 } }),
    el("p", { html: "<strong>Đề:</strong> " + given }),
    el("div", { style: { overflowX: "auto" } }, [
      el(
        "ol",
        { style: { lineHeight: "1.7", paddingLeft: "20px" } },
        steps.map(([a, b]) => el("li", { html: a + "<br><span class='small text-3'>Vì sao hợp lệ: " + b + "</span>" })),
      ),
    ]),
    el("details", {}, [
      el("summary", { text: "Xem kết quả và kiểm tra", style: { cursor: "pointer", fontWeight: "600" } }),
      el("p", { html: "<strong>Kết quả:</strong> " + result }),
      el("p", { html: "<strong>Kiểm tra:</strong> " + check }),
      ...(mistake ? [el("p", { html: "<strong>Lỗi thường gặp:</strong> " + mistake })] : []),
    ]),
  ]);
}

const SUB = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇"];

function sv(tag, attrs, parent) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function svgLine(svg, x1, y1, x2, y2, stroke = COLORS.text, width = 2) {
  return sv("line", { x1, y1, x2, y2, stroke, "stroke-width": width, "stroke-linecap": "round" }, svg);
}

function dot(svg, x, y, fill = COLORS.text) {
  return sv("circle", { cx: x, cy: y, r: 3.4, fill }, svg);
}

function txt(svg, x, y, str, opts = {}) {
  return svgText(svg, x, y, str, { size: opts.size || 11, anchor: opts.anchor || "middle", fill: opts.fill || COLORS.text2, weight: opts.weight || "400" });
}

const fmtV = (v) => formatSI(v, "V", 4);
const fmtA = (i) => formatSI(i, "A", 4);
const fmtR = (r) => formatSI(r, "Ω", 3);

// Dòng tổng và điện áp ra (có kẹp khi bão hoà) của mạch 4 bit.
function dacState(code, vref, rOhm, rfOhm) {
  const ia = weightedBranches(code, 4, vref, rOhm).reduce((s, b) => s + b.i, 0);
  const vRaw = weightedOutput(code, 4, vref, rOhm, rfOhm);
  const saturated = Math.abs(vRaw) > SAT + 1e-9;
  const va = saturated ? -SAT : vRaw;
  return { ia, vRaw, va, saturated, ss: (rfOhm * vref) / (8 * rOhm) };
}

// ---------------------------------------------------------------------------
// Sơ đồ mạch DAC 4 bit. Luồng: V_REF -> công tắc -> điện trở -> nút (−) -> R_F -> ngõ ra.
// opts: { code, vref, r = 10 kΩ, rf, onToggle(bitIndex) }
// ---------------------------------------------------------------------------
function circuitSvg({ code, vref, r = 10000, rf, onToggle }) {
  const svg = sv("svg", { viewBox: "0 0 380 440", role: "img", "aria-label": "Mạch DAC điện trở trọng số 4 bit" });
  svg.style.width = "100%";
  svg.style.maxWidth = "420px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";

  const st = dacState(code, vref, r, rf);
  const branches = weightedBranches(code, 4, vref, r); // MSB trước
  const rows = [52, 128, 204, 280];
  const busX = 110;
  const pivotX = 230;
  const mult = ["R", "2R", "4R", "8R"];
  const iMax = vref / r;

  txt(svg, 190, 12, `V<sub>REF</sub> = ${fmtV(vref)}, R = ${fmtR(r)}`, { size: 11, fill: COLORS.text });

  // Thanh nút tổng (bus) đi từ hàng đầu xuống nút (−) của op-amp.
  const yOp = 390;
  const yMinus = yOp - 15;
  svgBusLine(svg, busX, rows[0], busX, yMinus);
  svgBusLine(svg, busX, yMinus, 128, yMinus);

  branches.forEach((b, k) => {
    const y = rows[k];
    const w = b.on ? Math.max(2.6, 12 * (b.i / iMax)) : 2;
    // "Ống" tô màu bên dưới điện trở: dày theo dòng.
    svgLine(svg, busX, y, pivotX, y, b.on ? COLORS.logic1 : COLORS.border, w);
    drawResistor(svg, busX, y, pivotX, y, `${mult[k]} = ${fmtR(b.r)}`);
    dot(svg, busX, y);
    drawSwitch(svg, pivotX, y, b.on ? 1 : 0, { labels: ["V<sub>REF</sub>", "0 V"], label: "b" + SUB[b.bit] });
    txt(svg, (busX + pivotX) / 2, y + 24, b.on ? fmtA(b.i) : "0 A", { size: 11, fill: b.on ? COLORS.peachDeep : COLORS.text3, weight: b.on ? "700" : "400" });
    if (onToggle) {
      const hit = sv("rect", { x: pivotX - 14, y: y - 34, width: 120, height: 68, fill: "transparent" }, svg);
      hit.style.cursor = "pointer";
      hit.addEventListener("click", () => onToggle(b.bit));
    }
  });

  // R_F và op-amp.
  const yRf = 340;
  const xFb = 236;
  const feedColor = st.ia > 0 ? COLORS.logic1 : COLORS.border;
  svgLine(svg, busX, yRf, xFb, yRf, feedColor, st.ia > 0 ? 3.5 : 2);
  drawResistor(svg, busX, yRf, xFb, yRf, `R<sub>F</sub> = ${fmtR(rf)}`);
  svgLine(svg, xFb, yRf, xFb, yOp, feedColor, st.ia > 0 ? 3.5 : 2);
  dot(svg, busX, yRf);
  const op = drawOpAmp(svg, 170, yOp, { size: 60 });
  svgLine(svg, op.out.x, yOp, 300, yOp, COLORS.text, 2);
  dot(svg, xFb, yOp);
  drawGround(svg, op.plus.x, op.plus.y);
  txt(svg, busX - 8, yMinus - 28, "nút (−) ≈ 0 V", { size: 10, anchor: "end" });
  txt(svg, busX - 8, yMinus - 16, `I<sub>a</sub> = ${fmtA(st.ia)}`, { size: 11, anchor: "end", fill: COLORS.text, weight: "700" });
  txt(svg, 304, yOp - 8, "V<sub>a</sub>", { size: 12, anchor: "start", fill: COLORS.text });
  txt(svg, 304, yOp + 8, fmtV(st.va), { size: 12, anchor: "start", fill: st.saturated ? COLORS.error : COLORS.text, weight: "700" });
  if (st.saturated) txt(svg, 304, yOp + 24, "bão hoà", { size: 11, anchor: "start", fill: COLORS.error, weight: "700" });
  return svg;
}

function svgBusLine(svg, x1, y1, x2, y2) {
  return svgLine(svg, x1, y1, x2, y2, COLORS.text, 2.6);
}

// Sơ đồ op-amp mắc đảo tối thiểu (dùng ở khái niệm A).
function invertingCard() {
  const svg = sv("svg", { viewBox: "0 0 360 170", role: "img", "aria-label": "Op-amp mắc đảo với điện trở hồi tiếp" });
  svg.style.width = "100%";
  svg.style.maxWidth = "400px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  const op = drawOpAmp(svg, 200, 90, { size: 60 });
  const nodeX = 110;
  svgLine(svg, 24, op.minus.y, op.minus.x, op.minus.y);
  txt(svg, 24, op.minus.y - 8, "I<sub>a</sub> →", { size: 12, anchor: "start", fill: COLORS.peachDeep, weight: "700" });
  dot(svg, nodeX, op.minus.y);
  svgLine(svg, nodeX, op.minus.y, nodeX, 28);
  drawResistor(svg, nodeX, 28, 280, 28, "R<sub>F</sub>");
  svgLine(svg, 280, 28, 280, op.out.y);
  dot(svg, 280, op.out.y);
  svgLine(svg, op.out.x, op.out.y, 322, op.out.y);
  txt(svg, 326, op.out.y + 4, "V<sub>a</sub>", { size: 12, anchor: "start", fill: COLORS.text });
  drawGround(svg, op.plus.x, op.plus.y, { label: "0 V" });
  txt(svg, nodeX - 6, op.minus.y + 22, "đất ảo ≈ 0 V", { size: 11, anchor: "end", fill: COLORS.text });
  return el("div", { class: "card", style: { padding: "10px", marginBottom: "8px" } }, [
    svg,
    el("div", { class: "small text-3", style: { textAlign: "center" }, html: "Hình: op-amp mắc đảo. Dòng I<sub>a</sub> vào nút (−), đi qua R<sub>F</sub> ra ngõ ra." }),
  ]);
}

// Bảng dòng từng nhánh cho một mã (tính bằng weightedBranches).
function branchCard(code, vref, rOhm, bits = 4) {
  const rows = weightedBranches(code, bits, vref, rOhm);
  const total = rows.reduce((s, b) => s + b.i, 0);
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, html: `Dòng từng nhánh khi V<sub>REF</sub> = ${fmtV(vref)}, R = ${fmtR(rOhm)}, mã ${code.toString(2).padStart(bits, "0")}` }),
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, ["Bit", "Điện trở", "Giá trị bit", "Dòng nhánh"].map((h) => el("th", { text: h, style: { textTransform: "none" } })))]),
      el("tbody", {}, [
        ...rows.map((b) =>
          el("tr", {}, [
            el("td", { class: "mono", style: { textAlign: "center" }, text: "b" + SUB[b.bit] }),
            el("td", { class: "mono", style: { textAlign: "center" }, text: fmtR(b.r) }),
            el("td", { class: "mono", style: { textAlign: "center", background: b.on ? COLORS.logic1Bg : COLORS.logic0Bg }, text: b.on ? "1" : "0" }),
            el("td", { class: "mono", style: { textAlign: "center", fontWeight: b.on ? "700" : "400" }, text: fmtA(b.i) }),
          ]),
        ),
        el("tr", {}, [
          el("td", { class: "mono", colSpan: 3, style: { textAlign: "right", fontWeight: "700" }, html: "I<sub>a</sub> (tổng)" }),
          el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700", background: COLORS.successBg }, text: fmtA(total) }),
        ]),
      ]),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "Bảng dùng tiền tố tự chọn: 1 mA = 1000 µA, nên 0,25 mA hiển thị là 250 µA." }),
  ]);
}

// Bảng 16 mã của mạch (dòng tổng và V_a).
function allCodesTable(vref, rOhm, rfOhm) {
  const rows = [];
  for (let n = 0; n < 16; n++) {
    const st = dacState(n, vref, rOhm, rfOhm);
    rows.push(
      el("tr", {}, [
        el("td", { class: "mono", style: { textAlign: "center" }, text: n.toString(2).padStart(4, "0") }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: String(n) }),
        el("td", { class: "mono", style: { textAlign: "center" }, text: fmtA(st.ia) }),
        el("td", { class: "mono", style: { textAlign: "center", fontWeight: "700" }, text: fmtV(st.vRaw) }),
      ]),
    );
  }
  return el("div", { class: "card", style: { overflowX: "auto", maxHeight: "300px", overflowY: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, ["Mã b₃b₂b₁b₀", "N", "I<sub>a</sub>", "V<sub>a</sub>"].map((h) => el("th", { html: h, style: { textTransform: "none" } })))]),
      el("tbody", {}, rows),
    ]),
    el("div", { class: "small text-3", style: { textAlign: "center", marginTop: "6px" }, html: "Tiền tố tự chọn: 500 mV = 0,5 V; 100 µA = 0,1 mA." }),
  ]);
}

// Đồ thị bậc thang V_a theo N.
function stairCard(vref, rOhm, rfOhm) {
  const pts = [];
  for (let n = 0; n < 16; n++) pts.push({ x: n, y: weightedOutput(n, 4, vref, rOhm, rfOhm) });
  const svg = sv("svg", { viewBox: "0 0 360 230", role: "img", "aria-label": "Đồ thị điện áp ra theo mã" });
  svg.style.width = "100%";
  svg.style.maxWidth = "460px";
  svg.style.display = "block";
  svg.style.margin = "0 auto";
  staircasePlot(svg, pts, {
    width: 360,
    height: 230,
    xMin: 0,
    xMax: 16,
    yMin: -8.4,
    yMax: 0.6,
    xTicks: 8,
    yTicks: 4,
    xLabel: "mã N",
    yLabel: "Va (V)",
    refLines: [{ v: pts[15].y, color: COLORS.peachDeep }],
    margin: { l: 56, r: 10, t: 10, b: 34 },
  });
  return el("div", { class: "card", style: { padding: "10px", marginTop: "8px" } }, [
    svg,
    el("div", { class: "small text-3", style: { textAlign: "center" }, html: "Điện áp ra là <strong>bậc thang</strong>: mỗi mã tăng thêm một bước SS = 0,5 V (đi xuống vì dấu âm). Đường đứt là mức toàn giai FS = −7,5 V." }),
  ]);
}

// ---------------------------------------------------------------------------
// Widget tương tác: công tắc bit, V_REF, R_F.
// ---------------------------------------------------------------------------
function dacWidget() {
  const R = 10000;
  const state = { code: 11, vref: 8, rfK: 5 };
  const card = el("div", { class: "card", style: { padding: "12px" } });
  const svgHost = el("div");
  const chipsHost = el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", marginBottom: "10px" } });
  const out = el("div");
  const warn = el("div");

  function toggle(bit) {
    state.code ^= 1 << bit;
    update();
  }

  function slider(label, min, max, key, unit) {
    const val = el("span", { class: "mono", style: { fontWeight: "700" } });
    const input = el("input", {
      type: "range",
      min,
      max,
      step: 1,
      value: state[key],
      style: { width: "100%" },
      "aria-label": label,
      oninput: (e) => {
        state[key] = Number(e.target.value);
        update();
      },
    });
    const wrap = el("div", { style: { marginBottom: "8px" } }, [
      el("div", { style: { display: "flex", justifyContent: "space-between", fontSize: "13px" } }, [el("span", { html: label }), val]),
      input,
    ]);
    wrap.setValue = () => {
      val.textContent = `${state[key]} ${unit}`;
    };
    return wrap;
  }
  const sVref = slider("V<sub>REF</sub>", 1, 10, "vref", "V");
  const sRf = slider("R<sub>F</sub>", 1, 10, "rfK", "kΩ");

  function update() {
    const rf = state.rfK * 1000;
    const st = dacState(state.code, state.vref, R, rf);

    clear(svgHost);
    svgHost.appendChild(circuitSvg({ code: state.code, vref: state.vref, r: R, rf, onToggle: toggle }));

    clear(chipsHost);
    for (let bit = 3; bit >= 0; bit--) {
      const v = (state.code >> bit) & 1;
      chipsHost.appendChild(
        el("button", {
          class: "mono",
          type: "button",
          "aria-label": `Đổi bit b${bit}`,
          style: {
            cursor: "pointer", textAlign: "center", padding: "6px 12px", borderRadius: "10px", minWidth: "52px",
            border: `2px solid ${v ? COLORS.logic1 : COLORS.logic0}`, background: v ? COLORS.logic1Bg : COLORS.logic0Bg, color: COLORS.text,
          },
          onclick: () => toggle(bit),
        }, [el("div", { class: "small", text: "b" + SUB[bit] }), el("div", { style: { fontSize: "20px", fontWeight: "700" }, text: String(v) })]),
      );
    }

    sVref.setValue();
    sRf.setValue();

    clear(out);
    const w = bitWeights(4, 1);
    const rows = [
      ["Mã", `<strong>${state.code.toString(2).padStart(4, "0")}₂</strong>`],
      ["N", `<strong>${state.code}</strong> = ${w.map((x, k) => ((state.code >> (3 - k)) & 1 ? x : 0)).join(" + ")}`],
      ["SS = R<sub>F</sub>·V<sub>REF</sub>/(8R)", `<strong>${fmtV(st.ss)}</strong>`],
      ["I<sub>a</sub> (tổng dòng)", `<strong>${fmtA(st.ia)}</strong>`],
      ["V<sub>a</sub> = −I<sub>a</sub>·R<sub>F</sub>", `<strong style="font-size:18px;color:${st.saturated ? COLORS.error : COLORS.text}">${fmtV(st.va)}</strong>`],
    ];
    out.appendChild(
      el("table", { class: "tbl tbl-bordered", style: { width: "100%", fontSize: "13px" } }, [
        el("tbody", {}, rows.map(([a, b]) => el("tr", {}, [el("td", { html: a }), el("td", { class: "mono", html: b })]))),
      ]),
    );

    clear(warn);
    if (st.saturated) {
      warn.appendChild(
        el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
          el("strong", { text: "Op-amp bão hoà! " }),
          el("span", { html: `Công thức đòi hỏi ${fmtV(st.vRaw)}, nhưng op-amp (nguồn ±15 V) chỉ ra tối đa khoảng ${SAT} V, nên V<sub>a</sub> bị kẹp ở ${fmtV(-SAT)}. Hãy giảm R<sub>F</sub> hoặc V<sub>REF</sub>.` }),
        ]),
      );
    }
  }

  card.appendChild(
    splitView(
      svgHost,
      el("div", {}, [
        el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "4px" }, text: "Bấm để đổi bit:" }),
        chipsHost,
        sVref,
        sRf,
        out,
        warn,
        el("div", { class: "small text-3", style: { marginTop: "8px" }, html: "R cố định = 10 kΩ. Dây dày/mảnh theo dòng: so sánh b₃ với b₀ khi cả hai cùng bằng 1." }),
      ]),
    ),
  );
  update();
  return card;
}
