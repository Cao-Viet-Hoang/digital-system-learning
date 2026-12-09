// Lesson 56: Thời gian trễ và mạch đếm đồng bộ đếm lên (C7-L5).
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, resetSectionCounter, ov, exercise } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";
import { timingDiagram } from "../utils/waveform.js";
import { ffChainSVG } from "../utils/counter-ui.js";
import { rippleStep, syncStep, UP_T, qBits, stateStr } from "../utils/counter-sim.js";

const tD = "t<sub>D</sub>";
const fMax = "f<sub>max</sub>";

export default {
  id: "sync-up-counter",
  order: 56,
  title: "Thời gian trễ và mạch đếm đồng bộ đếm lên",
  subtitle: "Đưa CK vào mọi flip-flop cùng lúc; các cổng AND quyết định flip-flop nào được lật.",
  objective:
    "Giải thích nhược điểm thời gian trễ cộng dồn của mạch đếm không đồng bộ và tính tần số CK tối đa; phân biệt mạch đếm đồng bộ và không đồng bộ; viết phương trình T0 = 1, T1 = Q0, T2 = Q1Q0, T3 = Q2Q1Q0 và giải thích quy tắc “lật khi mọi bit thấp hơn đều bằng 1”; phân tích mạch theo cách “tính T trước cạnh, lật tại cạnh”; mở rộng mạch thêm bit.",
  render,
};

function render(container) {
  resetSectionCounter();
  clear(container);

  // ===== 1. Mục tiêu =====
  container.appendChild(
    section(
      "Mục tiêu bài học",
      p("Sau bài này, bạn có thể:"),
      el("ul", { style: { lineHeight: "1.8" } }, [
        el("li", { html: "<strong>giải thích</strong> vì sao mạch đếm không đồng bộ (KĐB) bị trễ cộng dồn, và <strong>tính</strong> tần số CK tối đa của nó;" }),
        el("li", { html: "<strong>phân biệt</strong> mạch đếm đồng bộ (ĐB) với mạch KĐB: xung CK đi đến đâu, flip-flop (FF) nào đổi trạng thái lúc nào;" }),
        el("li", { html: "<strong>viết</strong> phương trình ngõ vào T của mạch đếm lên ĐB và <strong>giải thích</strong> quy tắc “bit lật khi mọi bit thấp hơn đều bằng 1”;" }),
        el("li", { html: "<strong>phân tích</strong> mạch theo hai bước “tính T trước cạnh CK, lật tại cạnh CK” và <strong>mở rộng</strong> mạch thêm một bit." }),
      ]),
      p("<span class='small text-2'>Bài này dùng lại FF T (T = 1 thì lật, T = 0 thì giữ), mạch đếm KĐB ở bài 52 và cổng AND ở bài 13.</span>"),
    ),
  );

  // ===== 2. Vấn đề trực giác =====
  container.appendChild(
    section(
      "Vấn đề trực giác: hàng domino và đồng hồ chung",
      p("Hãy nhớ lại mạch đếm KĐB: xung CK chỉ vào FF0, còn FF1 chờ FF0 lật, FF2 chờ FF1 lật… Giống một hàng quân domino: đẩy quân đầu, quân cuối đổ <em>sau cùng</em>."),
      el("div", { class: "card card-soft-butter", style: { padding: "14px" } }, [
        el("strong", { text: "Câu hỏi: " }),
        el("span", { html: "mỗi FF mất " + tD + " = 10 ns để đổi xong ngõ ra Q. Mạch đếm KĐB 8 bit chuyển từ <span class='mono'>0111 1111</span> sang <span class='mono'>1000 0000</span> thì cần bao lâu để <em>mọi</em> ngõ ra ổn định?" }),
        el("details", { style: { marginTop: "8px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Dự đoán trước, rồi bấm xem đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Ở bước chuyển này cả 8 FF đều lật, <strong>lần lượt từng FF một</strong>: FF0 xong sau 10 ns, FF1 xong sau 20 ns, … FF7 xong sau <strong>80 ns</strong>. Trong 80 ns đó, ngõ ra hiện những số “rác” (0111 1110, 0111 1100, …) mà đáng lẽ không tồn tại." }),
        ]),
      ]),
      p("Lỗi nằm ở chỗ các FF <em>nối tiếp nhau</em> trong chuỗi chờ. Ý tưởng sửa: cho <strong>tất cả FF nghe chung một xung CK</strong>, như cả lớp cùng nghe một hồi chuông thay vì truyền tai nhau. Khi đó mọi FF đổi cùng lúc."),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Ví von này khác thực tế ở đâu? " }),
        el("span", { html: "domino đổ chậm vì quân sau bị quân trước <em>đẩy</em>; trong mạch KĐB, FF sau bị kích bởi <em>cạnh xuống</em> của Q trước, cũng là một quan hệ nhân quả, nhưng mỗi “quân” mất đúng " + tD + " chứ không phải thời gian vật lý của một cú đẩy." }),
      ]),
      p("Nhưng có một câu hỏi lớn: nếu FF nào cũng nhận CK ở mọi xung, <em>làm sao chỉ một số FF lật</em> còn số khác đứng yên? Đây chính là nội dung bài này."),
    ),
  );

  // ===== 3. Khái niệm cốt lõi =====
  container.appendChild(
    section(
      "Khái niệm cốt lõi",
      el("h3", { text: "Thời gian trễ và vì sao mạch KĐB bị chậm" }),
      el("div", { class: "card card-soft-sky", style: { padding: "12px" } }, [
        el("strong", { text: "Thời gian trễ truyền (propagation delay, " }),
        el("strong", { html: tD + "): " }),
        el("span", { html: "khoảng thời gian từ lúc cạnh tích cực của CK đến khi ngõ ra Q của FF <em>đổi xong</em>. Đơn vị thường là ns (nano giây, 1 ns = 10⁻⁹ s)." }),
      ]),
      p("Trong mạch KĐB, FF<sub>i</sub> chỉ bắt đầu lật sau khi FF<sub>i−1</sub> đã lật xong. Vì vậy các độ trễ <strong>cộng dồn</strong>:"),
      settleTable(),
      p("Trường hợp xấu nhất (mọi FF cùng lật, như 0111 → 1000) mạch n bit cần <strong>n · " + tD + "</strong> để ổn định. Xung CK kế tiếp chỉ được đến <em>sau</em> khoảng đó, nếu không mạch sẽ đếm tiếp từ một số “chưa xong”. Vậy chu kỳ CK ≥ n · " + tD + ", suy ra:"),
      el("div", { class: "card mono", style: { padding: "12px", textAlign: "center", fontSize: "16px" }, html: fMax + " (KĐB) = 1 / (n · " + tD + ")" }),
      el("div", { class: "alert alert-info", style: { marginTop: "8px" } }, [
        el("strong", { text: "Tần số hoạt động tối đa (" }),
        el("strong", { html: fMax + "): " }),
        el("span", { text: "tần số CK cao nhất mà mạch còn đếm đúng. Công thức trên là cách tính đơn giản hóa để học: nó bỏ qua nhiều trễ khác (thời gian thiết lập của FF, trễ dây). Đừng xem nó là con số thật của một IC." }),
      ]),

      el("h3", { text: "Mạch đếm đồng bộ: cả nhóm nghe chung một CK" }),
      el("div", { class: "card card-soft-mint", style: { padding: "12px" } }, [
        el("strong", { text: "Mạch đếm đồng bộ (ĐB, synchronous counter): " }),
        el("span", { html: "xung CK được nối vào <strong>CK của tất cả FF</strong>. Mọi FF đổi trạng thái <em>cùng một lúc</em> tại cạnh CK, nên không có các trạng thái trung gian kéo dài (ở mức bài học, coi như nhảy thẳng)." }),
      ]),
      p("Thời gian ổn định chỉ còn khoảng một " + tD + " (các FF lật song song), nên " + fMax + " (ĐB) = 1 / " + tD + ". Cùng loại FF, mạch ĐB nhanh hơn mạch KĐB đúng n lần theo cách tính này. Chú ý: cách tính bỏ qua trễ của các cổng AND (xem bên dưới), nên con số thật thấp hơn một chút."),
      p("<strong>Tóm ý:</strong> KĐB trễ cộng dồn n · " + tD + "; ĐB trễ chỉ khoảng " + tD + "."),

      el("h3", { text: "Nếu FF nào cũng nhận CK thì ai quyết định FF nào lật?" }),
      p("Dùng chính <strong>ngõ vào T</strong> của FF T: T = 1 thì FF lật ở cạnh CK, T = 0 thì giữ nguyên (Qₙ₊₁ = T ⊕ Qₙ). Mỗi FF nhận CK như nhau, nhưng ngõ T khác nhau. Việc còn lại là nối T sao cho mạch đếm đúng nhị phân."),
      el("h3", { text: "Quy tắc đếm lên: lật khi mọi bit thấp hơn đều bằng 1" }),
      p("Nhìn phép cộng thêm 1. Bit thấp nhất luôn đổi. Một bit cao hơn chỉ đổi khi phép cộng “nhớ” lên tới nó, tức là khi <strong>mọi bit bên dưới đều đang là 1</strong>:"),
      el("div", { class: "card", style: { padding: "12px", overflowX: "auto" } }, [
        el("div", { class: "mono", style: { lineHeight: "1.9", fontSize: "13px", whiteSpace: "nowrap" }, html:
          "0011 + 1 = 0100 &nbsp;→ Q0, Q1, Q2 đổi (Q1, Q0 đều là 1 nên “nhớ” lan lên Q2)<br>" +
          "0010 + 1 = 0011 &nbsp;→ chỉ Q0 đổi (Q0 = 0 nên không có nhớ)" }),
      ]),
      p("Từ đó suy ra phương trình ngõ vào T (T<sub>i</sub> là ngõ T của FF<sub>i</sub>, “·” là AND):"),
      el("div", { class: "card mono", style: { padding: "14px", lineHeight: "2.1", fontSize: "16px", textAlign: "center" } }, [
        el("div", { html: "T0 = 1" }),
        el("div", { html: "T1 = Q0" }),
        el("div", { html: "T2 = Q1 · Q0" }),
        el("div", { html: "T3 = Q2 · Q1 · Q0" }),
      ]),
      p("<strong>Dạng nối tiếp</strong> dễ mở rộng hơn: T<sub>i</sub> = Q<sub>i−1</sub> · T<sub>i−1</sub> (T2 = Q1 · T1, T3 = Q2 · T2). Đọc là “FF<sub>i</sub> lật khi bit ngay dưới nó bằng 1 <em>và</em> bit ngay dưới đó cũng đang được lật”. Mỗi bit thêm vào cần thêm <strong>một FF và một cổng AND 2 ngõ vào</strong>."),
      el("div", { class: "alert alert-warning", style: { marginTop: "8px" } }, [
        el("strong", { text: "Lưu ý: " }),
        el("span", { html: "ở dạng nối tiếp, tín hiệu T đi qua chuỗi cổng AND, mỗi cổng cũng mất một khoảng trễ nhỏ. Với mạch nhiều bit, trễ này đáng kể. Ở bài này ta bỏ qua trễ của cổng AND cho đơn giản." }),
      ]),
      p("<strong>Tỉ lệ lật:</strong> FF0 lật ở mọi xung; FF1 lật ở 1 xung trong 2; FF2 ở 1 trong 4; FF3 ở 1 trong 8 (tức 50 %, 25 %, 12,5 % số xung đối với FF1, FF2, FF3). Đây là lý do mạch đếm chia tần số, như bài 52."),
      toggleRatioTable(),

      el("h3", { text: "Cách phân tích: hai bước, lặp lại ở mỗi xung" }),
      el("ol", { style: { lineHeight: "1.9" } }, [
        el("li", { html: "<strong>Trước cạnh CK:</strong> từ Q hiện tại, tính T3, T2, T1, T0." }),
        el("li", { html: "<strong>Tại cạnh CK:</strong> FF nào có T = 1 thì lật, FF nào có T = 0 thì giữ. Tất cả xảy ra cùng lúc." }),
      ]),
      p("Vì sao phải tách hai bước? Ở bước 2 các Q đổi, nên T cũng đổi theo. Nếu bạn tính T bằng Q <em>mới</em>, bạn sẽ dùng nhầm số của xung sau. T phải được tính từ Q <strong>ngay trước</strong> cạnh."),
      p("<strong>Tóm ý:</strong> ĐB = CK chung + ngõ T điều khiển; đếm lên: T0 = 1, T<sub>i</sub> = Q<sub>i−1</sub>·T<sub>i−1</sub>; phân tích = tính T trước, lật sau."),
    ),
  );

  // ===== 4. Ví dụ từng bước =====
  container.appendChild(
    section(
      "Ví dụ từng bước",
      // Ví dụ 1
      el("div", { class: "card card-soft-lavender", style: { padding: "14px" } }, [
        el("h3", { html: "Ví dụ 1: tính tần số tối đa (" + tD + " = 10 ns, 8 bit)", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "<strong>KĐB:</strong> trường hợp xấu nhất cả 8 FF lật nối tiếp ⇒ 8 × 10 ns = <strong>80 ns</strong>." }),
          el("li", { html: "Chu kỳ CK phải ≥ 80 ns ⇒ " + fMax + " = 1 / 80 ns = 12,5 × 10⁶ Hz = <strong>12,5 MHz</strong>." }),
          el("li", { html: "<strong>ĐB:</strong> các FF lật song song ⇒ chỉ 10 ns ⇒ " + fMax + " = 1 / 10 ns = <strong>100 MHz</strong>." }),
          el("li", { html: "Kiểm tra: ĐB nhanh hơn 100 / 12,5 = 8 lần, đúng bằng số bit." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> với " + tD + " = 20 ns và 5 bit, " + fMax + " của KĐB và ĐB là bao nhiêu? Tính trước, rồi bấm xem đáp án." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "KĐB: 5 × 20 = 100 ns ⇒ 10 MHz. ĐB: 20 ns ⇒ 50 MHz." }),
        ]),
      ]),

      // Ví dụ 2
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 2: hai bước trong 5 xung đầu (bắt đầu từ 0000)", style: { marginTop: 0 } }),
        p("Quy tắc từng hàng: tính T từ Q <em>trước</em> xung; FF có T = 1 lật, FF có T = 0 giữ."),
        stepTable(),
        el("p", { class: "small", style: { marginBottom: 0 }, html:
          "<strong>Đọc kỹ hàng 4:</strong> trước xung 4, Q = 0011 nên Q1 = Q0 = 1 ⇒ T2 = Q1·Q0 = 1; T1 = Q0 = 1; T0 = 1; T3 = Q2·Q1·Q0 = 0·1·1 = 0. Vậy FF2, FF1, FF0 lật cùng lúc: 0011 → 0100 và <em>không</em> có trạng thái trung gian." }),
        el("p", { class: "small text-2", style: { marginBottom: 0, marginTop: "6px" }, html: "<strong>Tự kiểm tra các hàng còn lại:</strong> 0111 ⇒ T3T2T1T0 = 1111 ⇒ 1000; 1011 ⇒ 0111 ⇒ 1100; 1111 ⇒ 1111 ⇒ 0000." }),
      ]),

      // Ví dụ 3
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 3: đang ở 1011, sau một xung?", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "Q3Q2Q1Q0 = 1011, nên Q3 = 1, Q2 = 0, Q1 = 1, Q0 = 1." }),
          el("li", { html: "T0 = 1. T1 = Q0 = 1. T2 = Q1·Q0 = 1·1 = 1. T3 = Q2·Q1·Q0 = 0·1·1 = 0." }),
          el("li", { html: "Tại cạnh CK: FF0, FF1, FF2 có T = 1 nên lật (1→0, 1→0, 0→1); FF3 có T = 0 nên giữ 1." }),
          el("li", { html: "Kết quả: Q3Q2Q1Q0 = <strong>1100</strong> (11 → 12). Ba FF lật <strong>cùng lúc</strong>." }),
        ]),
        el("p", { class: "small text-2", style: { marginBottom: 0 }, html: "<strong>Tự thử:</strong> đang ở 0110, những FF nào lật? Dự đoán trước." }),
        el("details", { style: { marginTop: "6px" } }, [
          el("summary", { class: "small", style: { cursor: "pointer", fontWeight: "600" }, text: "Đáp án" }),
          el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: "Q0 = 0 nên T1 = 0, T2 = 0·1 = 0, T3 = 0. Chỉ T0 = 1 ⇒ chỉ FF0 lật ⇒ <strong>0111</strong>." }),
        ]),
      ]),

      // Ví dụ 4
      el("div", { class: "card card-soft-lavender", style: { padding: "14px", marginTop: "10px" } }, [
        el("h3", { text: "Ví dụ 4: mở rộng lên 5 bit", style: { marginTop: 0 } }),
        el("ol", { style: { lineHeight: "1.9", margin: 0 } }, [
          el("li", { html: "FF4 chỉ được lật khi mọi bit bên dưới đều bằng 1: Q3 = Q2 = Q1 = Q0 = 1." }),
          el("li", { html: "Vậy T4 = Q3·Q2·Q1·Q0." }),
          el("li", { html: "Vì T3 = Q2·Q1·Q0 nên có thể viết gọn T4 = Q3 · T3: <strong>thêm một FF và một cổng AND 2 ngõ vào</strong> (một ngõ là Q3, ngõ kia lấy từ ngõ T3 đã có sẵn)." }),
        ]),
      ]),
      p("<strong>Tóm ý:</strong> mọi ví dụ đều theo cùng thủ tục: đọc Q hiện tại ⇒ tính T ⇒ FF có T = 1 lật cùng lúc."),
    ),
  );

  // ===== 5. Ví dụ thực tế + minh họa tương tác =====
  container.appendChild(
    section(
      "Minh họa tương tác: đồng bộ và không đồng bộ, chạy song song",
      el("div", { class: "card card-soft-peach", style: { padding: "14px" } }, [
        el("h3", { text: "Ví dụ thực tế: bộ đếm nhị phân 4 bit đồng bộ trong IC 74LS161", style: { marginTop: 0 } }),
        el("ul", { style: { lineHeight: "1.8", margin: 0, paddingLeft: "20px" } }, [
          el("li", { html: "<strong>Thiết bị:</strong> IC 74LS161 (và họ 74HC161) là mạch đếm nhị phân 4 bit <em>đồng bộ</em>; bộ định thời (timer) trong vi điều khiển cũng thường xây theo kiểu đồng bộ với xung nhịp hệ thống." }),
          el("li", { html: "<strong>Dùng ở đâu:</strong> ngõ ra Q thường được đưa vào bộ giải mã để “bắt” một con số, ví dụ bật đèn báo khi đếm tới <span class='mono'>0000</span>." }),
          el("li", { html: "<strong>Nếu dùng mạch KĐB:</strong> khi chuyển 0111 → 1000, ngõ ra thoáng đi qua 0110, 0100, <span class='mono'>0000</span>, rồi mới tới 1000. Bộ giải mã sẽ thấy <span class='mono'>0000</span> trong vài chục ns và bật đèn nhầm (một xung ngắn sai, gọi là “gai” – glitch). Mạch ĐB không đi qua các trạng thái trung gian kéo dài như vậy (0111 → 1000 trong một bước); chỉ có thể còn gai rất ngắn do các FF lệch trễ nhỏ, thường được xử lý bằng cách lấy mẫu theo xung nhịp." }),
          el("li", { html: "<strong>Hãy thử:</strong> đặt mạch ở 0111 bằng nút bên dưới, bấm một xung và so sánh danh sách “trạng thái trung gian” của hai mạch." }),
        ]),
      ]),
      el("h3", { text: "Phòng thí nghiệm: hai mạch cùng nghe một CK" }),
      p("Hai mạch 4 bit bên dưới đếm lên và nhận cùng xung CK (cạnh xuống ↓). <strong>Cách dùng:</strong> (1) chọn trạng thái xuất phát; (2) tick các FF bạn đoán sẽ lật; (3) bấm <em>Bước 1</em> để xem T của mạch ĐB, rồi <em>Bước 2</em> để áp cạnh CK. Màu dây: xanh/đỏ theo mức 0/1; FF nền vàng là FF đang lật."),
      syncVsRippleLab(),
      p("<strong>Tóm ý:</strong> cùng dãy số đếm, nhưng mạch KĐB đi qua các trạng thái trung gian và tốn n · " + tD + ", còn mạch ĐB nhảy thẳng trong khoảng " + tD + "."),
    ),
  );

  // ===== 6. Lỗi thường gặp =====
  container.appendChild(
    section(
      "Lỗi thường gặp",
      el("div", { class: "grid grid-2" }, [
        mistake("❶ Tính T sau cạnh CK", "T phải tính từ Q <em>hiện tại, trước khi lật</em>. Nếu dùng Q mới, bạn đang tính cho xung kế tiếp."),
        mistake("❷ Tưởng mạch ĐB cũng có trạng thái trung gian", "Mọi FF nhận CK chung và đổi cùng lúc, nên 0111 → 1000 là một bước duy nhất. (Chỉ mạch KĐB mới gợn qua các số trung gian.)"),
        mistake("❸ Quên T0 = 1", "FF0 phải lật ở <em>mọi</em> xung. Nếu T0 = 0, mạch đứng yên mãi vì các T khác đều phụ thuộc Q0."),
        mistake("❹ Xem công thức f<sub>max</sub> là con số chính xác", "Công thức 1/(n·t<sub>D</sub>) hay 1/t<sub>D</sub> bỏ qua trễ cổng AND, thời gian thiết lập, trễ dây. Nó chỉ dùng để so sánh hai kiểu mạch."),
      ]),
    ),
  );

  // ===== 7. Kiểm tra nhanh =====
  container.appendChild(
    quizSection("sync-up-counter", [
      {
        prompt: "Mạch đếm đồng bộ thì xung CK được đưa đến đâu?",
        options: [{ label: "CK của tất cả FF" }, { label: "Chỉ CK của FF MSB" }, { label: "Chỉ CK của FF LSB" }, { label: "CK của FF MSB và FF LSB" }],
        answer: 0,
        hint: "“Đồng bộ” nghĩa là các FF cùng nghe một nhịp.",
        explanation: "Trong mạch ĐB, CK nối chung vào mọi FF nên chúng đổi trạng thái cùng lúc. Chỉ FF LSB nhận CK là đặc điểm của mạch KĐB.",
      },
      {
        prompt: "Khuyết điểm của mạch đếm không đồng bộ là gì?",
        options: [
          { label: "Trễ nhỏ nên chỉ đếm được tần số cao" },
          { label: "Trễ nhỏ nên chỉ đếm được tần số thấp" },
          { label: "Trễ lớn (cộng dồn) nên chỉ đếm được tần số thấp" },
          { label: "Trễ lớn nên đếm được tần số cao" },
        ],
        answer: 2,
        hint: "Các FF lật nối tiếp nhau, mỗi FF mất t<sub>D</sub>.",
        explanation: "Trễ cộng dồn tới n · t<sub>D</sub>, chu kỳ CK phải ≥ khoảng đó, nên tần số CK tối đa thấp.",
      },
      {
        prompt: "Phương trình ngõ vào T đúng cho mạch đếm lên ĐB dùng FF T là?",
        options: [
          { label: "T0 = 1, T1 = " + ov("Q0") + ", …" },
          { label: "T0 = 0, T1 = Q0, …" },
          { label: "T0 = 1, T1 = Q0, T2 = Q1Q0, T3 = Q2Q1Q0" },
          { label: "T0 = 1, T1 = " + ov("Q0") + ", T2 = " + ov("Q1") + ov("Q0") + ", T3 = " + ov("Q2") + ov("Q1") + ov("Q0") },
        ],
        answer: 2,
        hint: "Đếm lên: bit lật khi mọi bit thấp hơn đều bằng 1.",
        explanation: "FF0 lật mọi xung (T0 = 1); FFi lật khi Q(i−1)…Q0 đều bằng 1. Dạng có Q gạch trên là của mạch đếm xuống (bài kế tiếp).",
      },
      {
        prompt: "Mạch đếm lên ĐB đang ở 1011. Sau một xung CK, trạng thái là?",
        options: [{ label: "1010" }, { label: "1100" }, { label: "1111" }, { label: "0100" }],
        answer: 1,
        hint: "Tính T3T2T1T0 từ 1011 trước.",
        explanation: "T0 = 1, T1 = Q0 = 1, T2 = Q1Q0 = 1, T3 = Q2Q1Q0 = 0 ⇒ T3T2T1T0 = 0111 ⇒ FF0, FF1, FF2 lật: 1011 → 1100.",
      },
      {
        prompt: "Mạch KĐB 10 bit, t<sub>D</sub> = 5 ns. Tần số CK tối đa theo cách tính của bài là?",
        options: [{ label: "200 MHz" }, { label: "20 MHz" }, { label: "50 MHz" }, { label: "10 MHz" }],
        answer: 1,
        hint: "Thời gian ổn định xấu nhất = n · t<sub>D</sub>.",
        explanation: "10 × 5 ns = 50 ns ⇒ f<sub>max</sub> = 1 / 50 ns = 20 MHz. (200 MHz là kết quả của mạch ĐB: 1 / 5 ns.)",
      },
    ]),
  );

  // ===== 8. Bài tập =====
  container.appendChild(
    section(
      "Bài tập tự luyện",
      p("Làm từ dễ đến khó. Hãy tự giải trước rồi mới mở gợi ý và đáp án."),
      exercise(
        "Bài 1 (dễ)",
        "Mạch đếm lên ĐB 4 bit. Với các trạng thái hiện tại 0101, 0111, 1110, hãy điền T3T2T1T0 và trạng thái kế.",
        ["Với mỗi trạng thái: viết Q3Q2Q1Q0, tính T0, rồi T1 = Q0, T2 = Q1·Q0, T3 = Q2·Q1·Q0.", "Sau đó lật những FF có T = 1."],
        "0101: T3T2T1T0 = 0011 ⇒ 0110. &nbsp; 0111: T = 1111 ⇒ 1000. &nbsp; 1110: Q0 = 0 nên T = 0001 ⇒ 1111.",
      ),
      exercise(
        "Bài 2 (vừa)",
        "Mô tả mạch đếm lên ĐB 5 bit và viết T4.",
        ["FF4 lật khi nào? Hãy nhìn các bit bên dưới nó.", "Biểu diễn T4 qua T3 để biết cần thêm cổng gì."],
        "T4 = Q3·Q2·Q1·Q0 = Q3·T3. Thêm FF4 (nhận CK chung) và một cổng AND 2 ngõ vào có hai ngõ là Q3 và T3; ngõ ra nối vào T4.",
      ),
      exercise(
        "Bài 3 (vừa)",
        "Cho " + tD + " = 8 ns. So sánh " + fMax + " của mạch 6 bit KĐB và mạch 6 bit ĐB (theo cách tính của bài).",
        ["KĐB: thời gian ổn định xấu nhất = 6 × 8 ns.", "ĐB: chỉ một " + tD + "."],
        "KĐB: 6 × 8 = 48 ns ⇒ 1/48 ns ≈ 20,8 MHz. ĐB: 8 ns ⇒ 125 MHz. ĐB nhanh gấp 6 lần.",
      ),
      exercise(
        "Bài 4 (giải thích bằng lời)",
        "Vì sao T2 = Q1·Q0 mà không phải T2 = Q1?",
        ["So sánh hai bước chuyển 0010 → 0011 và 0011 → 0100.", "Bit Q2 chỉ đổi khi phép +1 “nhớ” lên tới nó."],
        "Q2 chỉ đổi khi cả Q1 và Q0 đều bằng 1 (ví dụ 011 → 100). Nếu T2 = Q1 thì ở 0010 (Q1 = 1, Q0 = 0) FF2 sẽ lật sai: cùng với FF0 lật đúng, mạch ra 0111 thay vì 0011.",
      ),
    ),
  );

  // ===== 9. Tóm tắt =====
  container.appendChild(
    section(
      "Tóm tắt",
      summary(null, [
        "Mạch KĐB có <strong>trễ cộng dồn</strong> n · " + tD + ", nên " + fMax + " = 1/(n · " + tD + ") thấp; còn sinh ra các trạng thái trung gian (có thể gây gai ở bộ giải mã phía sau).",
        "Mạch ĐB: <strong>CK nối vào mọi FF</strong>, các FF lật cùng lúc, trễ chỉ khoảng " + tD + " ⇒ đếm được tần số cao hơn. Ví dụ thực tế: IC 74LS161.",
        "Đếm lên: bit lật khi <strong>mọi bit thấp hơn đều bằng 1</strong> ⇒ T0 = 1, T<sub>i</sub> = Q<sub>i−1</sub>·T<sub>i−1</sub>. Thêm bit = thêm một FF và một AND 2 ngõ vào.",
        "Phân tích: <strong>tính T từ Q hiện tại trước cạnh CK, rồi FF có T = 1 lật tại cạnh</strong>.",
        "Bài kế tiếp: mạch đếm ĐB <strong>đếm xuống</strong> và mạch đếm lên/xuống có tín hiệu chọn chiều.",
      ]),
    ),
  );

}

// ============================================================================
// Static pieces
// ============================================================================
function mistake(title, html) {
  return el("div", { class: "card card-soft-peach" }, [
    el("h3", { text: title, style: { marginTop: 0 } }),
    el("p", { html }),
  ]);
}

const tdS = { textAlign: "center" };

// Settling time of each stage of a 4-bit ripple counter (worst case, every FF toggles).
function settleTable() {
  const rows = [0, 1, 2, 3].map((i) =>
    el("tr", {}, [
      el("td", { class: "mono", style: tdS, text: `FF${i}` }),
      el("td", { class: "mono", style: tdS, html: `${i + 1} · ${tD}` }),
      el("td", { style: { minWidth: "140px" } }, [
        el("div", { style: { height: "14px", width: `${(i + 1) * 25}%`, background: COLORS.peach, border: `1px solid ${COLORS.borderStrong}`, borderRadius: "4px" } }),
      ]),
    ]),
  );
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, html: "Mạch KĐB 4 bit, trường hợp mọi FF cùng lật: ngõ ra FF<sub>i</sub> ổn định sau bao lâu kể từ cạnh CK?" }),
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, [el("th", { text: "FF" }), el("th", { html: "ổn định sau" }), el("th", { text: "" })])]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// How often each FF toggles in 16 pulses of a 4-bit up counter (computed by simulation).
function toggleRatioTable() {
  const n = 4, pulses = 16;
  const counts = new Array(n).fill(0);
  let s = 0;
  for (let k = 0; k < pulses; k++) {
    const r = syncStep(s, n, UP_T);
    r.toggled.forEach((i) => { counts[i] += 1; });
    s = r.next;
  }
  const rows = counts.map((c, i) =>
    el("tr", {}, [
      el("td", { class: "mono", style: tdS, text: `FF${i}` }),
      el("td", { class: "mono", style: tdS, text: String(c) }),
      el("td", { class: "mono", style: tdS, text: `1 trong ${pulses / c} xung` }),
    ]),
  );
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("div", { class: "small text-2", style: { textAlign: "center", marginBottom: "6px" }, text: `Số lần mỗi FF lật trong ${pulses} xung đầu (đếm bằng mô phỏng, từ 0000 về 0000):` }),
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["FF", "Số lần lật", "Tần suất"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// Worked table for the first 5 pulses: T computed BEFORE the edge, then toggling.
function stepTable() {
  const n = 4;
  let s = 0;
  const rows = [];
  for (let k = 1; k <= 5; k++) {
    const r = syncStep(s, n, UP_T);
    const t = r.inputs.map((o) => o.T); // index = FF
    rows.push(
      el("tr", {}, [
        el("td", { class: "mono", style: tdS, text: String(k) }),
        el("td", { class: "mono", style: tdS, text: stateStr(s, n) }),
        el("td", { class: "mono", style: tdS, text: [3, 2, 1, 0].map((i) => t[i]).join(" ") }),
        el("td", { class: "mono small", style: tdS, text: r.toggled.map((i) => `FF${i}`).join(", ") }),
        el("td", { class: "mono", style: { ...tdS, fontWeight: "700" }, text: stateStr(r.next, n) }),
      ]),
    );
    s = r.next;
  }
  return el("div", { class: "card", style: { overflowX: "auto" } }, [
    el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
      el("thead", {}, [el("tr", {}, ["Trước xung", "Q3Q2Q1Q0", "T3 T2 T1 T0", "FF lật", "Sau xung"].map((h) => el("th", { text: h })))]),
      el("tbody", {}, rows),
    ]),
  ]);
}

// ============================================================================
// Interactive lab: ripple (top) and synchronous (bottom) up counters, same CK
// ============================================================================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtNum = (x) => String(Number(x.toFixed(2))).replace(".", ",");

function syncVsRippleLab() {
  const N = 4; // bits drawn in the diagrams
  const MAXH = 8; // pulses kept in the timing diagram
  const st = {
    state: 0, phase: 0, busy: false, hist: [], histInit: 0, count: 0,
    nCalc: 8, tD: 10, preds: new Set(), feedback: null,
    rippleFrame: null, syncHot: [], lastRipple: null,
  };

  const rippleBox = el("div", { style: { overflowX: "auto", maxWidth: "100%" } });
  const syncBox = el("div", { style: { overflowX: "auto", maxWidth: "100%" } });
  const rippleNote = el("div", { class: "small", style: { marginTop: "4px" } });
  const syncNote = el("div", { class: "small", style: { marginTop: "4px" } });
  const predBox = el("div", { class: "row", style: { gap: "10px", alignItems: "center", flexWrap: "wrap", marginTop: "10px" } });
  const btnBox = el("div", { class: "row", style: { gap: "8px", flexWrap: "wrap", marginTop: "10px" } });
  const calcBox = el("div", { style: { marginTop: "12px" } });
  const waveBox = el("div", { style: { marginTop: "12px" } });

  const tNow = () => UP_T(qBits(st.state, N)).map((o) => o.T);

  function renderDiagrams() {
    const rs = st.rippleFrame ? st.rippleFrame.state : st.state;
    const rq = qBits(rs, N);
    rippleBox.replaceChildren(ffChainSVG({
      n: N, mode: "ripple", edge: "falling", values: rq,
      toggling: st.rippleFrame ? st.rippleFrame.toggling : [],
      ckValue: st.rippleFrame ? 0 : undefined,
    }));
    const sq = qBits(st.state, N);
    const tv = tNow();
    const hot = st.busy ? st.syncHot : st.phase === 1 ? tv.map((t, i) => (t ? i : -1)).filter((i) => i >= 0) : [];
    syncBox.replaceChildren(ffChainSVG({
      n: N, mode: "sync", edge: "falling", values: sq, tValues: tv, toggling: hot,
      ckValue: st.busy ? 0 : undefined,
    }));
  }

  function renderNotes() {
    const dec = st.state;
    syncNote.innerHTML =
      `Q3Q2Q1Q0 = <b class="mono">${stateStr(dec, N)}</b> = <b>${dec}</b>` +
      (st.phase === 1 ? ` &nbsp;|&nbsp; T3T2T1T0 = <b class="mono">${[3, 2, 1, 0].map((i) => tNow()[i]).join("")}</b> (đã tính, đang chờ cạnh CK)` : "");
    const l = st.lastRipple;
    if (st.busy && st.rippleFrame) {
      rippleNote.innerHTML = `Đang gợn: ngõ ra hiện <b class="mono">${stateStr(st.rippleFrame.state, N)}</b> (chưa phải kết quả cuối).`;
    } else if (l) {
      const mids = l.transients.map((x) => stateStr(x, N)).join(" → ");
      rippleNote.innerHTML = `Lần vừa rồi: ${stateStr(l.before, N)} → ${mids ? mids + " → " : ""}${stateStr(l.after, N)}. ` +
        `Có <b>${l.transients.length}</b> trạng thái trung gian; ${l.toggled.length} FF lật nối tiếp ⇒ ${l.toggled.length} × ${st.tD} = <b>${l.toggled.length * st.tD} ns</b>.`;
    } else {
      rippleNote.textContent = "Chưa có xung nào. Bấm “Xung CK” để xem tín hiệu gợn qua các FF.";
    }
    if (!st.busy && st.lastRipple) {
      syncNote.innerHTML += `<br>Lần vừa rồi: ${stateStr(st.lastRipple.before, N)} → ${stateStr(st.lastRipple.after, N)} ngay lập tức (không có trạng thái trung gian kéo dài), mất khoảng <b>${st.tD} ns</b>.`;
    }
  }

  function renderPred() {
    const boxes = [3, 2, 1, 0].map((i) =>
      el("label", { class: "small", style: { display: "inline-flex", gap: "4px", alignItems: "center", cursor: "pointer" } }, [
        el("input", {
          type: "checkbox", checked: st.preds.has(i),
          disabled: st.busy ? true : undefined,
          onchange: (e) => { if (e.target.checked) st.preds.add(i); else st.preds.delete(i); },
        }),
        `FF${i}`,
      ]));
    predBox.replaceChildren(
      el("span", { class: "small text-2", text: "Dự đoán: những FF nào sẽ lật ở xung kế?" }),
      ...boxes,
      st.feedback ? el("span", { class: "small", style: { color: st.feedback.ok ? COLORS.success : COLORS.error }, html: st.feedback.html }) : null,
    );
  }

  function renderButtons() {
    const dis = st.busy ? true : undefined;
    const mk = (text, fn, d) => el("button", { class: "btn btn-outline btn-sm", text, disabled: d || dis, onclick: fn });
    btnBox.replaceChildren(
      mk("Bước 1: tính T", () => { st.phase = 1; st.feedback = null; renderAll(); }, st.phase === 1 ? true : undefined),
      mk("Bước 2: cạnh CK ↓", () => pulse(), st.phase === 0 ? true : undefined),
      mk("Xung CK ↓ (cả hai bước)", () => pulse()),
      mk("Reset 0000", () => setState(0)),
      mk("Đặt 0111", () => setState(7)),
      mk("Đặt 1011", () => setState(11)),
    );
  }

  function setState(s) {
    if (st.busy) return;
    st.state = s; st.phase = 0; st.hist = []; st.histInit = s; st.count = 0;
    st.lastRipple = null; st.feedback = null; st.preds.clear(); st.rippleFrame = null;
    renderAll();
  }

  const resultsBox = el("div", { style: { marginTop: "8px", overflowX: "auto" } });
  function renderResults() {
    const n = st.nCalc, t = st.tD;
    const rippleT = n * t;
    resultsBox.replaceChildren(
      el("table", { class: "tbl tbl-bordered", style: { width: "auto", margin: "0 auto", fontSize: "14px" } }, [
        el("thead", {}, [el("tr", {}, [el("th", { text: "Mạch" }), el("th", { html: "Thời gian ổn định xấu nhất" }), el("th", { html: fMax + " = 1 / thời gian" })])]),
        el("tbody", {}, [
          el("tr", {}, [el("td", { text: "KĐB" }), el("td", { class: "mono", style: tdS, html: `${n} × ${t} ns = ${rippleT} ns` }), el("td", { class: "mono", style: tdS, text: `${fmtNum(1000 / rippleT)} MHz` })]),
          el("tr", {}, [el("td", { text: "ĐB" }), el("td", { class: "mono", style: tdS, text: `${t} ns` }), el("td", { class: "mono", style: tdS, text: `${fmtNum(1000 / t)} MHz` })]),
        ]),
      ]),
      el("div", { class: "small text-2", style: { textAlign: "center", marginTop: "6px" }, text: `Mạch ĐB nhanh gấp ${n} lần mạch KĐB (theo cách tính đơn giản hóa của bài).` }),
    );
    if (st.lastRipple) renderNotes();
  }

  function buildCalc() {
    const mkSlider = (label, min, max, val, unit, onInput) => {
      const out = el("b", { class: "mono", text: `${val}${unit}` });
      return el("div", { class: "row", style: { gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "4px" } }, [
        el("span", { class: "small text-2", style: { minWidth: "190px" }, html: label }),
        el("input", {
          type: "range", min, max, value: val, style: { maxWidth: "200px" },
          oninput: (e) => { out.textContent = `${e.target.value}${unit}`; onInput(Number(e.target.value)); },
        }),
        out,
      ]);
    };
    calcBox.replaceChildren(
      el("h3", { text: "Tính thời gian ổn định và tần số tối đa", style: { marginTop: 0 } }),
      mkSlider(`Thời gian trễ ${tD} của mỗi FF`, 1, 20, st.tD, " ns", (v) => { st.tD = v; renderResults(); }),
      mkSlider("Số bit n của mạch (chỉ để tính)", 4, 10, st.nCalc, " bit", (v) => { st.nCalc = v; renderResults(); }),
      resultsBox,
    );
    renderResults();
  }

  function renderWave() {
    if (!st.hist.length) {
      waveBox.replaceChildren(el("div", { class: "small text-2", text: "Giản đồ thời gian của mạch ĐB (CK, T1…T3, Q0…Q3) sẽ hiện ở đây sau xung đầu tiên." }));
      return;
    }
    const h = st.hist;
    const bit = (s, i) => (s >> i) & 1;
    const signals = [{ name: "CK", kind: "clock", values: h.map(() => 1) }];
    for (let i = 1; i < N; i++) signals.push({ name: `T${i}`, kind: "bit", values: h.map((x) => x.t[i]) });
    for (let i = 0; i < N; i++) signals.push({ name: `Q${i}`, kind: "bit", role: "output", initial: bit(st.histInit, i), values: h.map((x) => bit(x.state, i)) });
    waveBox.replaceChildren(
      el("div", { class: "small text-2", style: { marginBottom: "4px" }, html: "Giản đồ thời gian (mạch ĐB). T1 = Q0, T2 = Q1·Q0, T3 = Q2·Q1·Q0 được đọc <b>trước</b> mỗi cạnh CK." }),
      timingDiagram({
        signals, steps: h.length, mode: "period", edge: "falling", width: 560, showValues: true,
        labels: h.map((x) => String(x.index)), highlightStep: h.length - 1,
      }),
    );
  }

  function renderAll() {
    renderDiagrams();
    renderNotes();
    renderPred();
    renderButtons();
    renderWave();
  }

  async function pulse() {
    if (st.busy) return;
    st.busy = true;
    const before = st.state;
    const sr = syncStep(before, N, UP_T);
    const rr = rippleStep(before, N);
    const tBefore = sr.inputs.map((o) => o.T);

    // Prediction feedback.
    if (st.preds.size) {
      const guess = [...st.preds].sort().join(",");
      const real = sr.toggled.slice().sort().join(",");
      const names = sr.toggled.map((i) => `FF${i}`).join(", ");
      st.feedback = guess === real
        ? { ok: true, html: `Đúng! Các FF lật: ${names}.` }
        : { ok: false, html: `Chưa đúng. Các FF thật sự lật: ${names}. Tính T từ ${stateStr(before, N)} rồi thử lại.` };
    } else {
      st.feedback = null;
    }
    st.preds.clear();

    // The synchronous circuit settles at once; the ripple circuit goes stage by stage.
    st.state = sr.next;
    st.syncHot = sr.toggled;
    const path = [before, ...rr.transients, rr.next];
    st.lastRipple = null;
    for (let k = 1; k < path.length; k++) {
      const a = qBits(path[k - 1], N), b = qBits(path[k], N);
      st.rippleFrame = { state: path[k], toggling: b.map((v, i) => (v !== a[i] ? i : -1)).filter((i) => i >= 0) };
      renderAll();
      await sleep(300);
    }
    st.rippleFrame = null;
    st.busy = false;
    st.phase = 0;
    st.count += 1;
    st.hist.push({ index: st.count, state: sr.next, t: tBefore });
    if (st.hist.length > MAXH) st.histInit = st.hist.shift().state;
    st.lastRipple = { before, after: sr.next, transients: rr.transients, toggled: rr.toggled };
    renderAll();
  }

  buildCalc();
  renderAll();

  return el("div", { class: "card" }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, html: "Mạch đếm không đồng bộ (KĐB): CK chỉ vào FF0" }),
    rippleBox, rippleNote,
    el("div", { style: { fontWeight: "700", margin: "14px 0 4px" }, html: "Mạch đếm đồng bộ (ĐB): CK chung, T từ cổng AND" }),
    syncBox, syncNote,
    predBox, btnBox,
    el("hr", { style: { border: "none", borderTop: `1px solid ${COLORS.border}`, margin: "14px 0 0" } }),
    calcBox, waveBox,
  ]);
}
