// Lesson 95: DAC là gì? Trọng số bit, bước nhảy và toàn giai (outline C13-L1).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { formatSI } from "../utils/units.js";
import { toBinary } from "../utils/conversions.js";
import { svgText } from "../utils/waveform.js";
import { bitWeights, dacOutput, dacFullScale, dacResolutionPct, codeForVoltage, staircasePlot } from "../utils/dac-adc.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const V = (x, digits = 4) => formatSI(x, "V", digits);

export default {
  id: "dac-basics",
  order: 95,
  title: "DAC là gì? Trọng số bit, bước nhảy và toàn giai",
  subtitle: "Biến một số nhị phân thành một điện áp tỉ lệ với nó.",
  objective:
    "Giải thích chức năng của DAC; tính điện áp ra từ mã nhị phân bằng trọng số bit; tính bước nhảy (SS), điện áp toàn giai (FS) và độ phân giải; tìm mã cần đưa vào để có một điện áp cho trước.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>Giải thích</strong> DAC làm gì và nằm ở đâu trong chuỗi xử lý tín hiệu." }),
        el("li", { html: "<strong>Tính</strong> điện áp ra V<sub>A</sub> từ một mã nhị phân bằng cách cộng trọng số của các bit bằng 1." }),
        el("li", { html: "<strong>Tính</strong> bước nhảy SS, điện áp toàn giai FS và độ phân giải của một DAC n bit." }),
        el("li", { html: "<strong>Tìm</strong> mã cần đưa vào để DAC cho ra một điện áp cho trước." }),
      ]),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: số 1011 thành điện áp bằng cách nào?",
      p("Máy nghe nhạc lưu bài hát dưới dạng <strong>số</strong> (các dãy bit 0 và 1). Nhưng loa chỉ rung khi nhận được một <strong>điện áp thay đổi liên tục</strong>. Vậy làm sao biến dãy bit như <span class='mono'>1011</span> thành một điện áp cụ thể?"),
      p("Ở bài 02 bạn đã thấy trong chuỗi xử lý hỗn hợp, khối cuối cùng đổi tín hiệu số về tương tự. Khối đó gọi là <strong>DAC</strong> (Digital-to-Analog Converter: bộ chuyển đổi số sang tương tự)."),
      el("div", { class: "card card-soft-sky", style: { padding: "14px" } }, [
        el("h3", { text: "Ví von: bốn vòi nước chảy vào một xô", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "Có bốn vòi, mỗi vòi ứng với một bit. Vòi bên phải nhất (bit thấp) chảy nhỏ nhất; vòi bên cạnh chảy <strong>gấp đôi</strong>, rồi gấp đôi nữa, cứ thế." }),
          el("li", { html: "Bit bằng 1 nghĩa là <strong>mở vòi</strong>, bit bằng 0 là <strong>đóng vòi</strong>." }),
          el("li", { html: "Mực nước trong xô là tổng lượng nước của các vòi đang mở. Mực nước đó chính là điện áp ra." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Chỗ khác thực tế:</strong> trong mạch thật không có nước. Mỗi bit đóng góp một phần điện áp (hoặc dòng điện), và mạch cộng các phần đó lại. Các mạch cụ thể sẽ học ở những bài sau." }),
      ]),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" }, html: "<strong>Tóm ý:</strong> DAC cộng phần đóng góp của các bit bằng 1, trong đó mỗi bit có phần đóng góp gấp đôi bit đứng bên phải nó." }),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "3.1. Sơ đồ khối và trọng số bit" }),
      p("DAC có <strong>n ngõ vào số</strong> D<sub>n−1</sub> … D<sub>1</sub>D<sub>0</sub> (D<sub>0</sub> là LSB, bit thấp nhất; bit trái nhất là MSB), một ngõ vào <strong>điện áp chuẩn</strong> V<sub>REF</sub> và một <strong>ngõ ra tương tự</strong> V<sub>A</sub>."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>V<sub>REF</sub></strong> (reference voltage: điện áp chuẩn): một điện áp cố định đưa vào DAC, quyết định thang đo của điện áp ra." }),
        el("li", { html: "<strong>N</strong>: giá trị thập phân của mã. Ví dụ mã <span class='mono'>1011</span> có N = 8 + 2 + 1 = 11." }),
        el("li", { html: "<strong>b<sub>i</sub></strong>: bit thứ i của mã (đánh số từ 0 ở bit phải nhất)." }),
      ]),
      dacBlockDiagram(),
      p("<strong>Trọng số bit</strong> (bit weight) là phần điện áp mà bit đóng góp khi nó bằng 1. Bit b<sub>i</sub> có trọng số 2<sup>i</sup>·SS, trong đó <strong>SS</strong> (bước nhảy) là điện áp ứng với bit thấp nhất, sẽ định nghĩa ngay dưới đây. Điện áp ra là tổng các trọng số của những bit bằng 1:"),
      el("div", { class: "card mono", style: { padding: "14px", textAlign: "center", fontSize: "17px", lineHeight: "2" } }, [
        el("div", { html: "V<sub>A</sub> = b<sub>n−1</sub>·2<sup>n−1</sup>·SS + … + b<sub>1</sub>·2·SS + b<sub>0</sub>·SS = <strong>N · SS</strong>" }),
      ]),
      p("<strong>Bước nhảy SS</strong> (step size; giáo trình gọi là hệ số chuyển đổi) là lượng điện áp ra tăng thêm khi mã tăng 1 đơn vị. Nó bằng điện áp ứng với mã <span class='mono'>0…01</span>, tức điện áp của 1 LSB."),
      example1(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" }, html: "<strong>Tóm ý:</strong> V<sub>A</sub> = N · SS, trong đó N là giá trị thập phân của mã. Muốn tính, hãy đổi mã sang N rồi nhân với SS." }),

      el("h3", { text: "3.2. Toàn giai, số mức và độ phân giải", style: { marginTop: "20px" } }),
      p("Với n bit, mã nhỏ nhất là 0 (toàn bit 0) và mã lớn nhất là 2<sup>n</sup> − 1 (toàn bit 1). Từ đó có các đại lượng sau:"),
      el("div", { class: "grid grid-2", style: { gap: "10px" } }, [
        defCard("Toàn giai FS", "FS = (2ⁿ − 1) · SS", "Full scale: điện áp ra lớn nhất, ứng với mã toàn bit 1.", "card-soft-peach"),
        defCard("Số mức ra", "2ⁿ mức", "Từ mã 0 đến mã 2ⁿ − 1, tức 2ⁿ − 1 bước giữa các mức.", "card-soft-mint"),
        defCard("Độ phân giải theo %", "SS / FS × 100 % = 100 % / (2ⁿ − 1)", "Một bước nhảy chiếm bao nhiêu phần trăm toàn thang. Số càng nhỏ, DAC càng mịn.", "card-soft-lavender"),
        defCard("Độ phân giải theo bit", "n bit", "Cách nói gọn: DAC 8 bit mịn hơn DAC 4 bit. Có tài liệu tính phần trăm theo 1/2ⁿ; bài này dùng SS/FS.", "card-soft-butter"),
      ]),
      example2(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" }, html: "<strong>Tóm ý:</strong> thêm bit thì số mức tăng gấp đôi và SS nhỏ lại, nên điện áp ra mịn hơn; FS vẫn tính từ mã lớn nhất 2ⁿ − 1." }),

      el("h3", { text: "3.3. Bài toán ngược: cần một điện áp, nhập mã nào?", style: { marginTop: "20px" } }),
      p("Khi biết SS và điện áp V<sub>A</sub> mong muốn, ta đảo công thức: <strong>N = V<sub>A</sub> ÷ SS</strong>, rồi đổi N sang nhị phân n bit. Vì mã chỉ nhận giá trị nguyên, nếu N không nguyên thì chọn mã gần nhất."),
      miniInverse(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" }, html: "<strong>Tóm ý:</strong> DAC chỉ tạo được các điện áp là bội số nguyên của SS; điện áp khác phải làm tròn về mức gần nhất. Phần tiếp theo có ví dụ đầy đủ, gồm cả trường hợp phải làm tròn." }),

      el("h3", { text: "Lỗi thường gặp", style: { marginTop: "20px" } }),
      el("div", { class: "grid grid-2" }, [
        mistakeCard("❶ Nhầm FS = 2ⁿ · SS", "Mã lớn nhất là 2ⁿ − 1 nên FS = (2ⁿ − 1)·SS. Ví dụ 4 bit, SS = 0,5 V: FS = 7,5 V chứ không phải 8 V."),
        mistakeCard("❷ Đọc mã từ phải sang trái", "Bit trái nhất là MSB, trọng số lớn nhất. Đảo thứ tự bit làm N sai hoàn toàn."),
        mistakeCard("❸ Nhầm số mức với số bước", "n bit có 2ⁿ mức nhưng chỉ 2ⁿ − 1 bước giữa chúng. 6 bit: 64 mức, 63 bước."),
        mistakeCard("❹ Quên đổi mã sang thập phân", "Không nhân thẳng chuỗi bit với SS. Đổi mã thành N (hoặc cộng trọng số) trước."),
      ]),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước: bài toán ngược",
      p("Ở phần 3 bạn đã tính V<sub>A</sub> từ mã (ví dụ 1) và tìm SS, FS (ví dụ 2). Ví dụ dưới đây làm ngược lại và đi chậm từng bước: biết điện áp cần có, tìm mã cần nhập, kể cả khi điện áp đó không tạo được chính xác."),
      example3(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px" }, html: "<strong>Tóm ý:</strong> đổi V<sub>A</sub> thành N = V<sub>A</sub> ÷ SS; nếu N nguyên thì đổi sang nhị phân, nếu không thì so hai mã kề nhau và chọn mã cho điện áp gần nhất." }),
    ),
  );

  // ===== 5. Minh họa tương tác (có card ví dụ thực tế) =====
  container.appendChild(
    section(
      "Minh hoạ: tự tay điều khiển một DAC",
      p("Trước khi tự thao tác, hãy xem công cụ tính ở trên làm việc ở đâu trong một thiết bị quen thuộc."),
      realWorldCard(),
      el("div", { class: "alert alert-info", style: { marginTop: "10px", marginBottom: "14px" }, html: "<strong>Tóm ý:</strong> DAC càng nhiều bit thì SS càng nhỏ, đường điện áp càng mịn; đó là lý do âm thanh chất lượng cao dùng DAC 16 bit trở lên." }),
      p("Giờ đến lượt bạn. Bấm vào các bit <strong>0/1</strong> để &ldquo;mở vòi&rdquo;. Quan sát bảng: bit nào bằng 1 thì ô đóng góp sáng lên và được cộng vào V<sub>A</sub>. Đổi SS hoặc chuyển sang 8 bit để thấy bậc thang mịn hơn."),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "Bật <strong>Chế độ dự đoán</strong>, đổi bit, tự cộng trọng số rồi nhập V<sub>A</sub> để kiểm tra." }),
        el("li", { html: "Bấm <strong>Đếm lên tự động</strong>: mã tăng từ 0 đến mã lớn nhất. Điện áp ra tăng theo <em>từng bậc</em>, không trơn mượt." }),
      ]),
      dacWidget(),
      p("<span class='small text-2'>Câu hỏi suy ngẫm: khi chuyển từ 4 bit sang 8 bit, đồ thị bậc thang thay đổi thế nào? Bạn sẽ gặp lại dạng bậc thang này ở bài về mạch tạo sóng răng cưa.</span>"),
    ),
  );

  // ===== 6. Quiz =====
  container.appendChild(
    quizSection("dac-basics", [
      {
        prompt: "DAC 4 bit có SS = 0,25 V. Đưa vào mã 1000, V<sub>A</sub> bằng bao nhiêu?",
        options: [{ label: "0,25 V" }, { label: "1,0 V" }, { label: "2,0 V" }, { label: "4,0 V" }],
        answer: 2,
        hint: "Chỉ có MSB bằng 1. Trọng số của MSB trong DAC 4 bit là 8.",
        explanation: "N = 8, V<sub>A</sub> = 8 × 0,25 = 2,0 V.",
      },
      {
        prompt: "DAC 6 bit tạo ra bao nhiêu mức điện áp khác nhau?",
        options: [{ label: "6" }, { label: "32" }, { label: "63" }, { label: "64" }],
        answer: 3,
        hint: "Số mã khác nhau của n bit là 2ⁿ.",
        explanation: "2⁶ = 64 mức (mã 0 đến 63), tức 63 bước giữa các mức. 63 là số bước, không phải số mức.",
      },
      {
        prompt: "Trong DAC n bit, bit nào có trọng số lớn nhất và bằng bao nhiêu?",
        options: [{ label: "LSB, bằng SS" }, { label: "MSB, bằng 2ⁿ⁻¹ · SS" }, { label: "MSB, bằng 2ⁿ · SS" }, { label: "Mọi bit có trọng số như nhau" }],
        answer: 1,
        hint: "MSB là bit trái nhất, vị trí n − 1.",
        explanation: "Bit b<sub>i</sub> có trọng số 2<sup>i</sup> · SS. MSB có i = n − 1 nên trọng số 2ⁿ⁻¹ · SS, khoảng một nửa toàn giai.",
      },
      {
        prompt: "Hai DAC cùng FS = 7,5 V, một cái 4 bit, một cái 8 bit. SS của DAC 8 bit gần nhất với giá trị nào?",
        options: [{ label: "0,5 V" }, { label: "0,25 V" }, { label: "0,029 V" }, { label: "0,0039 V" }],
        answer: 2,
        hint: "SS = FS ÷ (2ⁿ − 1).",
        explanation: "7,5 ÷ 255 ≈ 0,0294 V. DAC 4 bit có SS = 7,5 ÷ 15 = 0,5 V; nhiều bit hơn thì bậc thang mịn hơn.",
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
        "DAC 4 bit, SS = 0,2 V. Tính V<sub>A</sub> cho các mã 0101, 1100, 1111.",
        ["Đổi từng mã sang N trước.", "0101 = 5, 1100 = 12, 1111 = 15. Rồi nhân với SS."],
        "N = 5, 12, 15 nên V<sub>A</sub> = " + [5, 12, 15].map((n) => V(dacOutput(n, 0.2))).join("; ") + ".",
      ),
      exercise(
        "Bài 2 (cơ bản)",
        "DAC 10 bit, SS = 5 mV. Tính FS và độ phân giải theo phần trăm.",
        ["Mã lớn nhất của 10 bit là 2¹⁰ − 1.", "Độ phân giải = 100 % ÷ (2ⁿ − 1)."],
        "FS = 1023 × 5 mV = " + V(dacFullScale(10, 0.005)) + ". Độ phân giải = 100 ÷ 1023 ≈ " + dacResolutionPct(10).toFixed(4).replace(".", ",") + " %.",
      ),
      exercise(
        "Bài 3 (vận dụng)",
        "DAC 8 bit cho 2,0 V khi mã là <span class='mono'>01100100</span>. Cần đưa mã nào vào để có 4,6 V?",
        ["Đổi 01100100 sang thập phân.", "SS = 2,0 ÷ N ứng với mã đó.", "N cần tìm = 4,6 ÷ SS rồi đổi sang nhị phân 8 bit."],
        "01100100₂ = 100 nên SS = 2,0 ÷ 100 = 0,02 V. N = 4,6 ÷ 0,02 = 230 = 128 + 64 + 32 + 4 + 2, mã <span class='mono'>" + toBinary(230, 8) + "</span>. Kiểm tra: 230 × 0,02 = " + V(dacOutput(230, 0.02)) + ".",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Khi tăng mã từ 0 đến 15 liên tục, vì sao điện áp ra của DAC có dạng bậc thang chứ không phải đường thẳng mịn? Muốn bậc thang mịn hơn mà vẫn giữ FS thì làm gì?",
        ["Mã chỉ nhận giá trị nguyên.", "Giữa hai mã liên tiếp không có mã nào khác.", "SS = FS ÷ (2ⁿ − 1). Muốn SS nhỏ hơn thì thay đổi đại lượng nào?"],
        "Mỗi mã ứng với một mức điện áp cố định, và mã nhảy từng đơn vị nên điện áp nhảy từng bước SS. Muốn mịn hơn thì tăng số bit n: SS = FS ÷ (2ⁿ − 1) nhỏ lại. Có thể lọc thêm bằng mạch lọc để làm trơn đường ra, như bài 02 đã nhắc.",
      ),
    ),
  );

  // ===== 8. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "DAC biến mã n bit thành điện áp: <strong>V<sub>A</sub> = N · SS</strong>.",
        "Mỗi bit có trọng số gấp đôi bit bên phải; MSB đóng góp khoảng nửa thang.",
        "<strong>FS = (2ⁿ − 1) · SS</strong>; DAC n bit có 2ⁿ mức ra và độ phân giải SS/FS = 100 %/(2ⁿ − 1).",
        "Nhiều bit hơn thì SS nhỏ hơn, bậc thang mịn hơn. Trong máy nghe nhạc, DAC biến mẫu số thành điện áp đưa ra loa.",
        "Bài tiếp theo (96): mạch điện thật tạo ra các trọng số này bằng điện trở và op-amp (DAC điện trở trọng số nhị phân).",
      ]),
    ),
  );
}

// Small worked example right after 3.3 (the full example 3 is in section 4).
function miniInverse() {
  const ss = 0.25;
  const r = codeForVoltage(1.75, ss, 4);
  return el("div", { class: "card card-soft-sky", style: { marginTop: "12px" } }, [
    el("h3", { html: "Ví dụ nhanh: cần 1,75 V", style: { marginTop: 0 } }),
    el("p", { style: { marginBottom: 0 }, html: "DAC 4 bit, SS = 0,25 V. N = 1,75 ÷ 0,25 = <strong>" + r.code + "</strong> (số nguyên, nên tạo được chính xác). Đổi sang nhị phân 4 bit: " + r.code + " = 4 + 2 + 1, mã <span class='mono'>" + toBinary(r.code, 4) + "</span>. Kiểm tra: " + r.code + " × 0,25 = " + V(dacOutput(r.code, ss)) + "." }),
  ]);
}

function realWorldCard() {
  const ss16 = 2 / (2 ** 16 - 1);
  const ss8 = 2 / (2 ** 8 - 1);
  return el("div", { class: "card card-soft-mint", style: { padding: "14px" } }, [
    el("h3", { text: "Ví dụ thực tế: DAC âm thanh trong máy nghe nhạc / điện thoại", style: { marginTop: 0 } }),
    el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
      el("li", { html: "<strong>Ở đâu:</strong> bài hát được lưu thành các <em>mẫu</em> số, mỗi mẫu là một mã nhị phân. DAC đọc từng mã và tạo điện áp tương ứng để gửi tới tai nghe hoặc loa." }),
      el("li", { html: "<strong>Số liệu (giả sử cho dễ tính):</strong> toàn giai FS = 2 V. DAC 16 bit có 2<sup>16</sup> = " + 2 ** 16 + " mức, SS = 2 ÷ 65535 ≈ " + formatSI(ss16, "V", 3) + "." }),
      el("li", { html: "<strong>Nếu thiếu bit:</strong> DAC 8 bit cùng FS chỉ có " + 2 ** 8 + " mức, SS = 2 ÷ 255 ≈ " + formatSI(ss8, "V", 3) + ", lớn hơn khoảng " + Math.round(ss8 / ss16) + " lần. Đường điện áp thô, có thể nghe thấy tiếng rè nhẹ." }),
    ]),
    el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Hãy thử:</strong> với DAC 8 bit ở trên, mã 100 cho điện áp bao nhiêu? (đáp án: " + V(dacOutput(100, ss8), 3) + ")" }),
  ]);
}

// ============================================================================
// Pieces
// ============================================================================

// Worked-example card: given -> steps (action + why) -> result/check/mistake hidden in <details>.
function exampleCard(title, { given, steps, result, check, mistake, tryIt }) {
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
    ...(tryIt
      ? [el("details", { style: { marginTop: "6px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2 }, html: "<strong>Tự thử:</strong> " + tryIt.q }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: tryIt.a }),
      ])]
      : []),
  ]);
}

// Block diagram of an n-bit DAC (4 inputs drawn): digital inputs -> DAC -> V_A, with V_REF on top.
function dacBlockDiagram() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 360 170");
  svg.style.width = "100%";
  svg.style.maxHeight = "220px";
  const add = (tag, attrs, text) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    svg.appendChild(n);
    return n;
  };
  const txt = (x, y, t, o = {}) => add("text", { x, y, "font-size": o.size || 12, "font-family": "Inter, sans-serif", "font-weight": o.weight || "400", fill: o.fill || COLORS.text, "text-anchor": o.anchor || "middle" }, t);
  const arrow = (x1, y1, x2, y2) => {
    add("line", { x1, y1, x2, y2, stroke: COLORS.text2, "stroke-width": 1.6 });
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 6;
    add("path", { d: `M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)} Z`, fill: COLORS.text2 });
  };
  add("rect", { x: 130, y: 36, width: 100, height: 100, rx: 8, fill: COLORS.sky, stroke: COLORS.skyDeep, "stroke-width": 1.6 });
  txt(180, 92, "DAC", { size: 18, weight: "700" });
  const names = ["D₃ (MSB)", "D₂", "D₁", "D₀ (LSB)"];
  names.forEach((nm, i) => {
    const y = 56 + i * 24;
    arrow(70, y, 130, y);
    txt(66, y + 4, nm, { anchor: "end", size: 11 });
  });
  txt(100, 156, "n ngõ vào số (ví dụ n = 4)", { size: 10, fill: COLORS.text3 });
  arrow(180, 6, 180, 36);
  svgText(svg, 186, 18, "V<sub>REF</sub>", { anchor: "start", size: 11 });
  arrow(230, 86, 300, 86);
  svgText(svg, 332, 90, "V<sub>A</sub>", { size: 13, weight: "700" });
  txt(332, 106, "tương tự", { size: 10, fill: COLORS.text3 });
  return el("div", { class: "card", style: { padding: "10px" } }, [svg]);
}

// ----- Worked examples -------------------------------------------------------

function example1() {
  const ss = 0.5;
  const code = 0b1011;
  const w = bitWeights(4, ss); // MSB first: b3 b2 b1 b0
  const bits = toBinary(code, 4).split("").map(Number);
  const total = bits.reduce((s, b, i) => s + (b ? w[i] : 0), 0);
  const names = ["b₃", "b₂", "b₁", "b₀"];
  return exampleCard("Ví dụ minh hoạ 1: tính V<sub>A</sub> từ mã 1011", {
    given: "DAC 4 bit có SS = 0,5 V. Đưa vào mã <span class='mono'>1011</span>. Tính V<sub>A</sub>.",
    steps: [
      ["Trọng số từng bit: " + names.map((n, i) => `${n} = ${2 ** (3 - i)}·0,5 = ${V(w[i])}`).join("; ") + ".", "trọng số bit b<sub>i</sub> là 2<sup>i</sup>·SS, nên mỗi bit sang trái gấp đôi bit bên phải."],
      ["Mã 1011 có b₃ = 1, b₂ = 0, b₁ = 1, b₀ = 1. Chỉ cộng bit bằng 1: " + bits.map((b, i) => (b ? V(w[i]) : null)).filter(Boolean).join(" + ") + " = " + V(total) + ".", "bit bằng 0 là &ldquo;vòi đóng&rdquo;, không đóng góp gì."],
    ],
    result: "V<sub>A</sub> = " + V(total) + ".",
    check: "Cách độc lập: 1011₂ = 8 + 2 + 1 = " + code + ", rồi N·SS = " + code + " × 0,5 = " + V(dacOutput(code, ss)) + ". Hai cách cho cùng kết quả.",
    mistake: "đọc mã từ phải sang trái (coi bit trái là LSB): 1011 đảo thành 1101 = 13, cho 6,5 V, sai. Bit trái nhất luôn là MSB.",
    tryIt: { q: "với SS = 0,5 V, mã <span class='mono'>0110</span> cho bao nhiêu vôn? Dự đoán trước khi mở.", a: "Chỉ b₂ và b₁ bằng 1: " + V(2) + " + " + V(1) + " = " + V(dacOutput(0b0110, ss)) + ". Kiểm tra: N = 6, 6 × 0,5 = " + V(3) + "." },
  });
}

function example2() {
  const meas = 0.08;
  const ss = meas / 4;
  const code = 0b10110010;
  return exampleCard("Ví dụ minh hoạ 2: tìm SS từ một phép đo rồi tính FS", {
    given: "DAC 8 bit. Khi đưa mã <span class='mono'>00000100</span>, đo được V<sub>A</sub> = 0,08 V. Tìm SS, rồi tính V<sub>A</sub> cho mã <span class='mono'>10110010</span>, FS và độ phân giải theo phần trăm.",
    steps: [
      ["Mã 00000100 có N = 4. Từ V<sub>A</sub> = N·SS suy ra SS = 0,08 ÷ 4 = " + V(ss) + ".", "công thức V<sub>A</sub> = N·SS đúng với mọi mã, nên một phép đo đủ để biết SS."],
      ["Đổi 10110010₂ sang thập phân: 128 + 32 + 16 + 2 = " + code + ". Vậy V<sub>A</sub> = " + code + " × 0,02 = " + V(dacOutput(code, ss)) + ".", "phải đổi sang N trước rồi mới nhân với SS."],
      ["Mã lớn nhất của DAC 8 bit là 11111111₂ = 255, nên FS = 255 × 0,02 = " + V(dacFullScale(8, ss)) + ".", "FS là điện áp ra lớn nhất, ứng với mã toàn bit 1 (xem định nghĩa ở trên)."],
      ["Độ phân giải = SS ÷ FS × 100 % = 0,02 ÷ 5,1 × 100 % ≈ " + dacResolutionPct(8).toFixed(3).replace(".", ",") + " %.", "SS/FS cho biết một bước nhảy chiếm bao nhiêu phần của toàn thang; nó bằng 100 %/(2⁸ − 1) = 100 %/255."],
    ],
    result: "SS = 0,02 V; mã 10110010 cho 3,56 V; FS = 5,1 V; độ phân giải ≈ 0,392 %.",
    check: "3,56 ÷ 0,02 = 178 đúng bằng N đã đổi. FS ÷ SS = 5,1 ÷ 0,02 = 255 đúng bằng số bước (2⁸ − 1).",
    mistake: "tính FS = 256 × 0,02 = 5,12 V. Mã lớn nhất là 255 chứ không phải 256, vì bắt đầu đếm từ 0.",
    tryIt: { q: "DAC 6 bit có SS = 1 V. FS bằng bao nhiêu, có bao nhiêu mức khác nhau?", a: "FS = (2⁶ − 1) × 1 V = " + V(dacFullScale(6, 1)) + ". Số mức = 2⁶ = 64 (từ mã 0 đến mã 63), tức 63 bước." },
  });
}

function example3() {
  const ss = 0.5;
  const a = codeForVoltage(3.5, ss, 4);
  const b = codeForVoltage(2.6, ss, 4);
  return exampleCard("Ví dụ minh hoạ 3: bài toán ngược, cần điện áp cho trước thì nhập mã nào", {
    given: "DAC 4 bit, SS = 0,5 V. (a) Cần V<sub>A</sub> = 3,5 V. (b) Cần V<sub>A</sub> = 2,6 V.",
    steps: [
      ["(a) N = V<sub>A</sub> ÷ SS = 3,5 ÷ 0,5 = " + a.code + ".", "đảo công thức V<sub>A</sub> = N·SS."],
      ["Đổi " + a.code + " sang nhị phân 4 bit: " + a.code + " = 4 + 2 + 1 nên mã là <span class='mono'>" + toBinary(a.code, 4) + "</span>.", "N nguyên nên có mã chính xác; ghép đủ 4 bit bằng số 0 ở đầu."],
      ["(b) N = 2,6 ÷ 0,5 = 5,2, không phải số nguyên. Mã chỉ nhận giá trị nguyên nên chọn mã gần nhất: N = " + b.code + ", cho " + V(dacOutput(b.code, ss)) + ".", "giữa hai mã liền nhau không có mã nào khác, nên 2,6 V không tạo được chính xác."],
      ["Sai lệch = 2,5 − 2,6 = " + V(b.error) + ", nhỏ hơn nửa bước (0,25 V).", "chọn mã gần nhất thì sai lệch không quá một nửa SS."],
    ],
    result: "(a) mã <span class='mono'>" + toBinary(a.code, 4) + "</span> cho đúng 3,5 V. (b) mã <span class='mono'>" + toBinary(b.code, 4) + "</span> cho 2,5 V, lệch 0,1 V.",
    check: "(a) 0111₂ = 7, 7 × 0,5 = 3,5 V. (b) 0101₂ = 5, 5 × 0,5 = 2,5 V; mã tiếp theo (6) cho 3 V, xa hơn nên không chọn.",
    mistake: "làm tròn N lên hoặc xuống tuỳ hứng. Hãy so hai mã kề nhau và lấy mã cho điện áp gần nhất.",
    tryIt: { q: "với SS = 0,5 V, mã nào cho 6 V?", a: "N = 6 ÷ 0,5 = 12 = 8 + 4 nên mã là <span class='mono'>" + toBinary(12, 4) + "</span>." },
  });
}

function defCard(title, formula, desc, tone) {
  return el("div", { class: "card " + tone, style: { padding: "12px" } }, [
    el("div", { style: { fontWeight: "700" }, text: title }),
    el("div", { class: "mono", style: { margin: "6px 0", fontSize: "15px" }, text: formula }),
    el("div", { class: "small text-2", text: desc }),
  ]);
}

function mistakeCard(title, text) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html: text, style: { marginBottom: 0 } }),
  ]);
}

// ----- Interactive widget ----------------------------------------------------

const SS_OPTIONS = { 4: [0.25, 0.5, 1], 8: [0.02, 0.05, 0.1] };

function dacWidget() {
  const state = { bits: 4, code: 0b1011, ssIdx: 1, predict: false, revealed: true, timer: null };
  const root = el("div", { class: "card", style: { padding: "14px" } });
  const controls = el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" } });
  const tableHost = el("div", { style: { overflowX: "auto", marginTop: "10px" } });
  const outHost = el("div", { style: { marginTop: "10px" } });
  const plotHost = el("div", { style: { marginTop: "10px" } });
  root.append(controls, tableHost, outHost, plotHost);

  const ss = () => SS_OPTIONS[state.bits][state.ssIdx];
  const maxCode = () => 2 ** state.bits - 1;
  const stop = () => {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  };

  function setCode(c) {
    state.code = c;
    state.revealed = !state.predict;
    refresh();
  }

  function buildControls() {
    clear(controls);
    for (const n of [4, 8]) {
      controls.appendChild(el("button", {
        class: "btn btn-sm " + (state.bits === n ? "btn-primary" : "btn-outline"),
        text: n + " bit",
        onclick: () => {
          stop();
          state.bits = n;
          state.ssIdx = n === 4 ? 1 : 0;
          state.code = n === 4 ? 0b1011 : 0b10110010;
          state.revealed = !state.predict;
          buildControls();
          refresh();
        },
      }));
    }
    const sel = el("select", { "aria-label": "Bước nhảy SS", style: { padding: "5px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } },
      SS_OPTIONS[state.bits].map((v, i) => el("option", { value: String(i), text: "SS = " + V(v, 3), selected: i === state.ssIdx })));
    sel.addEventListener("change", () => {
      state.ssIdx = Number(sel.value);
      state.revealed = !state.predict;
      refresh();
    });
    controls.appendChild(sel);
    controls.appendChild(el("button", {
      class: "btn btn-outline btn-sm",
      text: state.timer ? "Dừng đếm" : "Đếm lên tự động",
      onclick: () => {
        if (state.timer) {
          stop();
        } else {
          state.revealed = true;
          state.predict = false;
          state.timer = setInterval(() => {
            if (!root.isConnected) return stop();
            setCode(state.code >= maxCode() ? 0 : state.code + 1);
          }, state.bits === 4 ? 400 : 30);
        }
        buildControls();
        refresh();
      },
    }));
    const lbl = el("label", { class: "small", style: { display: "flex", gap: "6px", alignItems: "center", cursor: "pointer" } });
    const cb = el("input", { type: "checkbox", checked: state.predict });
    cb.addEventListener("change", () => {
      state.predict = cb.checked;
      state.revealed = !state.predict;
      if (state.predict) stop();
      buildControls();
      refresh();
    });
    lbl.append(cb, "Chế độ dự đoán");
    controls.appendChild(lbl);
  }

  function refresh() {
    const n = state.bits;
    const step = ss();
    const w = bitWeights(n, step); // MSB first
    const bitsArr = toBinary(state.code, n).split("").map(Number); // MSB first
    const vOut = dacOutput(state.code, step);
    const fs = dacFullScale(n, step);

    // Table of weights.
    clear(tableHost);
    tableHost.appendChild(el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "13px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "Bit" }), ...bitsArr.map((_, i) => el("th", { class: "mono", html: "b<sub>" + (n - 1 - i) + "</sub>" }))])]),
      el("tbody", {}, [
        el("tr", {}, [el("th", { text: "Bấm 0/1" }), ...bitsArr.map((b, i) => el("td", { style: { textAlign: "center" } }, [
          el("button", {
            class: "btn btn-outline btn-sm mono",
            style: { minWidth: "34px", padding: "4px 6px", background: b ? COLORS.logic1Bg : COLORS.logic0Bg, fontWeight: "700" },
            text: String(b),
            "aria-label": "Bit b" + (n - 1 - i) + " đang bằng " + b,
            onclick: () => {
              stop();
              buildControls();
              setCode(state.code ^ (1 << (n - 1 - i)));
            },
          }),
        ]))]),
        el("tr", {}, [el("th", { text: "Trọng số" }), ...w.map((x) => el("td", { class: "mono small", style: { textAlign: "center" }, text: V(x, 3) }))]),
        el("tr", {}, [el("th", { text: "Đóng góp" }), ...w.map((x, i) => el("td", {
          class: "mono small",
          style: { textAlign: "center", fontWeight: bitsArr[i] ? "700" : "400", background: bitsArr[i] ? COLORS.successBg : COLORS.surface2, color: bitsArr[i] ? COLORS.text : COLORS.text3 },
          text: bitsArr[i] ? V(x, 3) : "0 V",
        }))]),
      ]),
    ]));

    // Output.
    clear(outHost);
    const hidden = state.predict && !state.revealed;
    outHost.appendChild(el("div", { style: { textAlign: "center" } }, [
      el("div", { class: "mono small text-2", html: "Mã <strong>" + toBinary(state.code, n) + "</strong> &rarr; N = " + state.code + " &rarr; V<sub>A</sub> = N × SS" }),
      el("div", { class: "mono", style: { fontSize: "30px", fontWeight: "700", margin: "4px 0" }, html: hidden ? "V<sub>A</sub> = ?" : "V<sub>A</sub> = " + V(vOut) }),
      el("div", { class: "small text-3", html: "FS = " + V(fs) + " &nbsp;|&nbsp; " + 2 ** n + " mức" }),
    ]));
    const barBox = el("div", { style: { height: "16px", background: COLORS.surface2, border: `1px solid ${COLORS.borderStrong}`, borderRadius: "8px", overflow: "hidden", margin: "8px 0" } }, [
      el("div", { style: { height: "100%", width: hidden ? "0%" : (vOut / fs * 100) + "%", background: COLORS.logic1 } }),
    ]);
    outHost.appendChild(barBox);
    if (state.predict) {
      const input = el("input", { type: "text", inputMode: "decimal", placeholder: "Điện áp (vôn)", "aria-label": "Dự đoán điện áp ra", style: { width: "110px", padding: "5px 8px", borderRadius: "8px", border: `1px solid ${COLORS.borderStrong}` } });
      const fb = el("span", { class: "small" });
      const check = () => {
        const g = parseFloat(input.value.replace(",", "."));
        if (!Number.isFinite(g)) {
          fb.textContent = "Hãy nhập một số, ví dụ 2,5.";
          return;
        }
        const ok = Math.abs(g - vOut) < step / 1000;
        state.revealed = true;
        refresh();
        const f = outHost.querySelector(".pred-fb");
        if (f) {
          f.textContent = ok ? "Đúng. Bạn đã cộng đúng các trọng số." : "Chưa đúng: bạn đoán " + V(g) + ", kết quả là " + V(vOut) + ". Hãy cộng lại trọng số của các bit bằng 1 trong bảng.";
          f.style.color = ok ? COLORS.text : "#b3412f";
        }
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      outHost.appendChild(el("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } }, [
        el("span", { class: "small", text: "Dự đoán trước khi xem:" }),
        input,
        el("button", { class: "btn btn-outline btn-sm", text: "Kiểm tra", onclick: check }),
        fb,
        el("span", { class: "small pred-fb" }),
      ]));
    }

    // Staircase.
    clear(plotHost);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 340 210");
    svg.style.width = "100%";
    svg.style.maxHeight = "280px";
    const pts = [];
    for (let c = 0; c <= maxCode(); c++) pts.push({ x: c, y: dacOutput(c, step) });
    staircasePlot(svg, pts, {
      width: 340,
      height: 210,
      mode: "step",
      xMin: 0,
      xMax: 2 ** n,
      yMin: 0,
      yMax: fs * 1.12,
      highlight: state.code,
      xLabel: "Mã N",
      yLabel: "Điện áp ra (V)",
      refLines: [{ v: fs, label: "FS", color: COLORS.peachDeep }],
    });
    plotHost.appendChild(el("div", { class: "small text-2", style: { textAlign: "center" }, html: "Đồ thị V<sub>A</sub> theo mã N: bậc thang, mỗi bước cao đúng SS. Chấm cam là mã hiện tại." }));
    plotHost.appendChild(svg);
  }

  buildControls();
  refresh();
  return root;
}
