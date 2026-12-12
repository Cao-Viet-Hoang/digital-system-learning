// Glossary of important terms.
import { el, clear } from "../utils/dom.js";

const TERMS = [
  { term: "Tín hiệu Analog", def: "Đại lượng thay đổi liên tục (ví dụ: điện áp từ microphone). Có thể nhận bất kỳ giá trị nào trong phạm vi của nó." },
  { term: "Tín hiệu Digital", def: "Tín hiệu chỉ nhận một tập hợp nhỏ các giá trị rời rạc, thường là hai — được hiểu là 0 và 1." },
  { term: "Bit", def: "Chữ số nhị phân — đơn vị thông tin nhỏ nhất của kỹ thuật số; giá trị 0 hoặc 1." },
  { term: "Byte", def: "Nhóm 8 bit. Thường là đơn vị nhỏ nhất có thể địa chỉ hóa trong bộ nhớ." },
  { term: "Nibble", def: "Nhóm 4 bit — đúng bằng một chữ số hex." },
  { term: "Nhị phân (cơ số 2)", def: "Hệ thống số với hai chữ số (0, 1) và lũy thừa của 2 là giá trị vị trí." },
  { term: "Thập phân (cơ số 10)", def: "Hệ thống số với mười chữ số (0–9) và lũy thừa của 10 là giá trị vị trí." },
  { term: "Thập lục phân (cơ số 16)", def: "Hệ thống số với mười sáu chữ số (0–9, A–F) — một chữ số hex = 4 bit." },
  { term: "Logic 0 / Logic 1", def: "Hai trạng thái nhị phân hợp lệ. Dải điện áp phụ thuộc vào công nghệ (ví dụ: CMOS, TTL)." },
  { term: "Vùng không xác định", def: "Dải điện áp giữa logic 0 và logic 1 nơi cổng không thể xác định giá trị đáng tin cậy." },
  { term: "Clock (xung nhịp)", def: "Tín hiệu dao động đều đặn điều phối hệ thống số; dữ liệu được lấy mẫu tại cạnh clock." },
  { term: "Dạng sóng (Waveform)", def: "Đồ thị giá trị tín hiệu theo thời gian." },
  { term: "BCD (Mã thập phân nhị phân)", def: "Mã hóa mỗi chữ số thập phân bằng nhóm 4-bit riêng (0000..1001)." },
  { term: "Mã Gray", def: "Mã hóa nhị phân mà các giá trị liên tiếp chỉ khác nhau đúng một bit." },
  { term: "ASCII", def: "Bảng mã tiêu chuẩn Mỹ cho trao đổi thông tin — ánh xạ ký tự sang mã số 7-bit." },
  { term: "ADC", def: "Bộ chuyển đổi analog-sang-digital — lấy mẫu điện áp liên tục và xuất số nhị phân." },
  { term: "DAC", def: "Bộ chuyển đổi digital-sang-analog — nhận số nhị phân và tạo ra điện áp tương ứng." },
  { term: "MSB / LSB", def: "Bit quan trọng nhất / bit ít quan trọng nhất — bit ngoài cùng bên trái / phải của giá trị nhị phân." },
  { term: "Màn hình 7 đoạn", def: "Màn hình gồm bảy đoạn LED (a..g) có thể hiển thị chữ số 0–9." },
  { term: "Nibble (trong BCD)", def: "Trong ngữ cảnh BCD, nhóm 4-bit biểu diễn đúng một chữ số thập phân." },

  // Chương Mạch tổ hợp ứng dụng — Encoder / Decoder / 7-segment
  { term: "Mạch mã hoá (Encoder)", def: "Mạch tổ hợp biến N đường tín hiệu rời rạc thành mã nhị phân n = ⌈log₂N⌉ bit. Tại mỗi thời điểm chỉ một đường được kích hoạt." },
  { term: "Mạch giải mã (Decoder)", def: "Mạch tổ hợp ngược với encoder: nhận mã nhị phân n bit, kích hoạt đúng một trong 2ⁿ đường ngõ ra." },
  { term: "Mạch mã hoá ưu tiên (Priority Encoder)", def: "Encoder cho phép nhiều ngõ vào cùng tích cực; mã ra luôn ứng với đường có chỉ số cao nhất, các đường nhỏ hơn bị bỏ qua." },
  { term: "Tích cực mức cao (Active-high)", def: "Tín hiệu coi là “đang yêu cầu / đang nhấn” khi ở logic 1. Ký hiệu không có gạch trên." },
  { term: "Tích cực mức thấp (Active-low)", def: "Tín hiệu coi là “đang yêu cầu / đang nhấn” khi ở logic 0. Ký hiệu có gạch trên (ví dụ I̅₃)." },
  { term: "Ngõ cho phép (Enable, E)", def: "Tín hiệu điều khiển bật/tắt cả khối mạch. Khi E không tích cực, mọi ngõ ra của mạch trở về mức không tích cực." },
  { term: "DEMUX (Demultiplexer)", def: "Mạch ngược của MUX: một ngõ vào dữ liệu, n ngõ vào địa chỉ, 2ⁿ ngõ ra — dữ liệu được đưa tới đúng một ngõ ra theo địa chỉ. Có thể tạo từ decoder có Enable." },
  { term: "Minterm", def: "Một tích đầy đủ các biến (mỗi biến xuất hiện đúng một lần, có hoặc không lấy bù) — bằng 1 ở đúng một hàng của bảng chân trị." },
  { term: "Maxterm", def: "Một tổng đầy đủ các biến — bằng 0 ở đúng một hàng của bảng chân trị. Là đối ngẫu của minterm." },
  { term: "BCD đảo", def: "Mã BCD nhưng các bit đã bị đảo (ví dụ ngõ ra 74LS147 ở dạng A̅₃A̅₂A̅₁A̅₀). Dễ ghép với mạch tích cực mức 0." },
  { term: "74LS147", def: "Vi mạch mã hoá ưu tiên 10 đường → 4 đường BCD. Có 9 ngõ vào tích cực mức 0 (I̅₁..I̅₉) và 4 ngõ ra BCD đảo." },
  { term: "74LS148", def: "Vi mạch mã hoá ưu tiên 8 → 3, ngõ vào tích cực mức 0, có ngõ EI cho phép và GS/EO để ghép tầng." },
  { term: "Anode chung (Common Anode – CA)", def: "Kiểu LED 7 đoạn có 7 anode nối chung lên V_CC. Mỗi đoạn sáng khi cathode bị kéo xuống mức 0." },
  { term: "Cathode chung (Common Cathode – CC)", def: "Kiểu LED 7 đoạn có 7 cathode nối chung xuống GND. Mỗi đoạn sáng khi anode được đưa lên mức 1." },
  { term: "Mạch giải mã LED 7 đoạn", def: "Mạch tổ hợp nhận BCD 4 bit và xuất ra 7 tín hiệu điều khiển 7 đoạn a..g để hiển thị số 0–9." },
  { term: "74LS47", def: "IC giải mã BCD → 7 đoạn cho LED Anode chung; ngõ ra tích cực mức 0. Có chân L̅T (lamp test), B̅I (blanking), R̅BI (ripple blanking input)." },
  { term: "74LS48", def: "Tương tự 74LS47 nhưng dành cho LED Cathode chung; ngõ ra tích cực mức 1." },
  { term: "Điện trở hạn dòng", def: "Điện trở nối tiếp với LED (~220–470 Ω) để giới hạn dòng qua LED ở mức an toàn (5–20 mA)." },
  { term: "Lamp Test (L̅T)", def: "Chân kiểm tra đèn trên IC giải mã 7 đoạn: kéo xuống 0 để bật cả 7 đoạn cùng lúc, dùng để kiểm tra LED còn tốt hay không." },
  { term: "Blanking Input (B̅I)", def: "Chân tắt toàn bộ ngõ ra của IC giải mã 7 đoạn; kéo xuống 0 thì 7 đoạn đều tắt, dùng để chớp số hoặc xoá hiển thị." },
  { term: "Ripple Blanking (R̅BI / R̅BO)", def: "Cơ chế ẩn các số 0 đầu/cuối vô nghĩa khi ghép nhiều LED 7 đoạn; chân RBO của IC trước nối vào RBI của IC sau." },

  // Chương Mạch đa hợp & giải đa hợp — MUX / DEMUX
  { term: "Mạch đa hợp (Multiplexer – MUX)", def: "Mạch tổ hợp có nhiều ngõ vào dữ liệu nhưng chỉ một ngõ ra; các đường chọn quyết định ngõ vào nào được nối thông tới ngõ ra. Còn gọi là bộ chọn dữ liệu (data selector). n đường chọn → 2ⁿ kênh." },
  { term: "Mạch giải đa hợp (Demultiplexer – DEMUX)", def: "Mạch ngược của MUX: một ngõ vào dữ liệu, nhiều ngõ ra; đường chọn quyết định ngõ ra nào nhận dữ liệu. Các ngõ ra khác bằng 0. n đường chọn → 2ⁿ ngõ ra." },
  { term: "Đường chọn (Select line)", def: "Các ngõ vào điều khiển của MUX/DEMUX, tạo mã nhị phân chỉ ra kênh được chọn. Số đường chọn n liên hệ với số kênh theo công thức 2ⁿ." },
  { term: "Bộ chọn dữ liệu (Data selector)", def: "Tên gọi khác của MUX, nhấn mạnh chức năng chọn một trong nhiều nguồn dữ liệu để đưa ra ngõ ra chung." },
  { term: "Dồn kênh theo thời gian (TDM)", def: "Time-Division Multiplexing: nhiều kênh dùng chung một đường truyền bằng cách truyền luân phiên theo thời gian — MUX dồn kênh ở đầu gửi, DEMUX tách kênh ở đầu nhận." },
  { term: "Đường truyền chung", def: "Một dây/kênh duy nhất chở dữ liệu của nhiều nguồn nhờ MUX–DEMUX, giúp giảm số dây so với việc nối riêng từng kênh." },
  { term: "Khung (Frame) trong TDM", def: "Một chu kỳ quét đủ tất cả các kênh đúng một lần (ví dụ mã chọn chạy 00→01→10→11). Sau mỗi khung, chu trình lặp lại." },
  { term: "Đồng bộ đường chọn", def: "Yêu cầu đường chọn của MUX và DEMUX luôn bằng nhau ở mọi thời điểm; nếu lệch pha, dữ liệu sẽ ra sai đích." },
  { term: "Mở rộng MUX/DEMUX (ghép tầng)", def: "Ghép các MUX/DEMUX nhỏ thành mạch lớn hơn: bit địa chỉ cao chọn khối, bit thấp chọn kênh trong khối (ví dụ hai MUX 4→1 + một MUX 2→1 = MUX 8→1)." },
  { term: "74LS151", def: "Vi mạch MUX 8→1 (3 đường chọn), có ngõ Enable và hai ngõ ra Y, Y̅." },
  { term: "74LS153", def: "Vi mạch gồm hai MUX 4→1 dùng chung đường chọn, mỗi MUX có Enable riêng." },
  { term: "74LS157", def: "Vi mạch gồm bốn MUX 2→1 dùng chung đường chọn — thường dùng để chuyển mạch 4 bit giữa hai nguồn." },

  // Mạch so sánh & kiểm tra chẵn lẻ
  { term: "Mạch so sánh (Comparator)", def: "Mạch tổ hợp so sánh hai số nhị phân A và B, có ba ngõ ra G (A > B), E (A = B), L (A < B); luôn có đúng một ngõ ra bằng 1. So sánh từ bit cao xuống bit thấp." },
  { term: "Ngõ vào mở rộng của mạch so sánh", def: "Ba ngõ vào I(A>B), I(A=B), I(A<B) nhận kết quả so sánh của tầng có trọng số cao hơn. Nếu I(A>B) hoặc I(A<B) = 1 thì ngõ ra theo luôn; chỉ khi I(A=B) = 1 tầng này mới tự so sánh. Tầng cao nhất đặt 0 1 0." },
  { term: "74LS85", def: "Vi mạch so sánh 4 bit có ba ngõ vào mở rộng (I_A>B, I_A=B, I_A<B), ghép nhiều IC để so sánh số dài hơn." },
  { term: "Bit kiểm tra chẵn lẻ (Parity bit)", def: "Bit gắn thêm vào nhóm dữ liệu để tổng số bit 1 là chẵn (parity chẵn) hoặc lẻ (parity lẻ), giúp máy thu phát hiện lỗi truyền." },
  { term: "Parity chẵn (Even parity)", def: "Quy ước chọn bit P sao cho tổng số bit 1 (dữ liệu + P) là số chẵn. P = XOR của tất cả các bit dữ liệu." },
  { term: "Parity lẻ (Odd parity)", def: "Quy ước chọn bit P sao cho tổng số bit 1 (dữ liệu + P) là số lẻ. P lẻ là đảo của P chẵn." },
  { term: "Mạch tạo parity (Parity generator)", def: "Mạch ở máy phát tạo bit parity từ dữ liệu, gồm chuỗi cổng XOR: n bit dữ liệu cần n − 1 cổng XOR 2 ngõ vào." },
  { term: "Mạch kiểm tra parity (Parity checker)", def: "Mạch ở máy thu XOR toàn bộ khung nhận (dữ liệu + P) để tạo tín hiệu báo lỗi E, ví dụ E = (D₁ ⊕ D₀) ⊕ (D₃ ⊕ D₂) ⊕ P. Với parity chẵn: E = 0 là không phát hiện lỗi, E = 1 là có lỗi. Không phát hiện được lỗi 2 bit." },

  // Chương 5 — Mạch cộng, trừ, nhân, chia, BCD, HEX
  { term: "Số nhớ (Carry)", def: "Bit 1 được chuyển sang cột bên trái khi tổng của một cột lớn hơn 1 (trong nhị phân). Ký hiệu C; số nhớ ra của cột i là Cᵢ." },
  { term: "Số mượn (Borrow)", def: "Bit 1 mà một cột phải mượn từ cột bên trái khi số bị trừ nhỏ hơn số trừ. Mượn vào ký hiệu B_I, mượn ra ký hiệu B_O." },
  { term: "Tràn không dấu (Unsigned overflow)", def: "Kết quả phép cộng số không dấu cần nhiều bit hơn số bit của mạch; biểu hiện bằng số nhớ cuối C = 1." },
  { term: "Mạch cộng bán phần (Half Adder – HA)", def: "Mạch cộng hai bit X, Y thành bit tổng S = X ⊕ Y và số nhớ ra C_O = X·Y. Không có ngõ vào số nhớ." },
  { term: "Mạch cộng toàn phần (Full Adder – FA)", def: "Mạch cộng ba bit X, Y và số nhớ vào C_I; cho ra bit tổng S = X ⊕ Y ⊕ C_I và số nhớ ra C_O. Có thể dựng từ hai HA và một cổng OR." },
  { term: "Số nhớ vào / ra (C_I / C_O)", def: "C_I là số nhớ đi vào một mạch cộng từ cột bên phải; C_O là số nhớ đi ra sang cột bên trái." },
  { term: "Hàm đa số (Majority function)", def: "Hàm cho ra 1 khi có ít nhất hai trong ba ngõ vào bằng 1. Số nhớ ra C_O của mạch cộng toàn phần chính là hàm đa số của X, Y, C_I." },
  { term: "Mạch cộng nối tiếp số nhớ (Ripple-Carry Adder)", def: "Mạch cộng nhiều bit gồm các mạch cộng toàn phần nối tiếp: C_O của tầng này đưa vào C_I của tầng kế tiếp." },
  { term: "Độ trễ lan truyền (Propagation delay)", def: "Thời gian từ khi ngõ vào của một cổng hay khối thay đổi đến khi ngõ ra phản ứng. Ở mạch cộng nối tiếp số nhớ, độ trễ cộng dồn qua từng tầng." },
  { term: "Số có dấu / không dấu (Signed / Unsigned number)", def: "Số không dấu dùng mọi bit để biểu diễn độ lớn; số có dấu dành một bit (bit dấu) để chỉ số âm hay dương." },
  { term: "Bit dấu (Sign bit)", def: "Bit cao nhất của số có dấu: 0 là số dương, 1 là số âm." },
  { term: "Dấu-độ lớn (Sign-magnitude)", def: "Cách biểu diễn số có dấu: bit dấu cộng với độ lớn viết như số không dấu. Có hai mã cho số 0 (+0 và −0)." },
  { term: "Bù 1 (One's complement)", def: "Số nhận được khi đảo mọi bit của một số nhị phân. Chỉ đảo bit chưa phải là cách biểu diễn số âm trong máy tính ngày nay." },
  { term: "Bù 2 (Two's complement)", def: "Bù 1 cộng 1. Trong n bit, mã bù 2 của −x bằng 2ⁿ − x, nên x + (−x) cho kết quả 0 khi bỏ nhớ cuối; nhờ đó phép trừ trở thành phép cộng." },
  { term: "Mở rộng dấu (Sign extension)", def: "Khi tăng số bit của số bù 2, chép bit dấu vào các bit mới bên trái để giữ nguyên giá trị." },
  { term: "Tràn số (Overflow – V)", def: "Kết quả phép cộng hoặc trừ số có dấu không biểu diễn được trong n bit. Phát hiện bằng V = C₍ₙ₋₁₎ ⊕ C₍ₙ₋₂₎, hoặc khi hai số cùng dấu cho kết quả khác dấu." },
  { term: "Cờ nhớ / cờ tràn (Carry flag / Overflow flag)", def: "Hai cờ khác nhau: cờ nhớ C báo tràn của số không dấu, cờ tràn V báo tràn của số có dấu." },
  { term: "Mạch trừ bán phần / toàn phần (Half / Full Subtractor)", def: "Mạch trừ một cột. Bán phần không có mượn vào; toàn phần có mượn vào B_I, cho hiệu D = X ⊕ Y ⊕ B_I và mượn ra B_O." },
  { term: "Mạch cộng/trừ (Adder-subtractor)", def: "Mạch cộng nhiều bit có thêm cổng XOR trên ngõ vào B và tín hiệu M: M = 0 là cộng, M = 1 là trừ bằng cách cộng bù 2 (A + B̄ + 1)." },
  { term: "Tích riêng phần (Partial product)", def: "Kết quả nhân số bị nhân với từng bit của số nhân, dịch trái theo vị trí bit. Tổng các tích riêng phần là tích cuối." },
  { term: "Mạch nhân mảng (Array multiplier)", def: "Mạch nhân tổ hợp gồm một mảng cổng AND tạo tích riêng phần và một mảng mạch cộng cộng dồn chúng." },
  { term: "Số bị chia / số chia / thương / số dư", def: "Trong phép chia: số bị chia = số chia × thương + số dư, với số dư nhỏ hơn số chia." },
  { term: "Phương pháp dịch trái cộng 3 (Double dabble)", def: "Cách đổi nhị phân sang BCD: dịch trái từng bit vào các nhóm BCD; trước mỗi lần dịch, nhóm nào ≥ 5 thì cộng 3." },
  { term: "Hiệu chỉnh +6 / −6 trong BCD (BCD correction)", def: "Khi cộng BCD, kết quả thô của một nhóm lớn hơn 9 hoặc có nhớ thì cộng thêm 0110 (6). Khi trừ BCD, nhóm có mượn thì trừ thêm 0110." },
  { term: "Mạch cộng BCD (BCD adder)", def: "Hai mạch cộng 4 bit và mạch phát hiện V = C_O + P₃P₂ + P₃P₁: mạch thứ hai cộng thêm 0VV0 vào kết quả thô để hiệu chỉnh." },
  { term: "Trạng thái bỏ (Unused / invalid code)", def: "Các tổ hợp 4 bit từ 1010 đến 1111 không biểu diễn chữ số BCD nào." },
  { term: "Bù 10 (Ten's complement)", def: "Số 10ⁿ trừ đi một số thập phân n chữ số. Dùng để hiểu kết quả âm của phép trừ BCD khi có mượn cuối." },

  // Chương 6 — Flip-flop và mạch chốt
  { term: "Mạch tuần tự (Sequential circuit)", def: "Mạch có ngõ ra phụ thuộc cả ngõ vào hiện tại lẫn trạng thái đã lưu trước đó. Cần phần tử nhớ như flip-flop." },
  { term: "Trạng thái (State)", def: "Thông tin mà mạch đang lưu, ví dụ giá trị Q của một flip-flop. Qₙ là trạng thái hiện tại, Qₙ₊₁ là trạng thái kế." },
  { term: "Hồi tiếp (Feedback)", def: "Đưa ngõ ra của mạch quay lại một ngõ vào. Hồi tiếp chéo giữa hai cổng NAND tạo ra phần tử nhớ." },
  { term: "Flip-flop (FF)", def: "Phần tử nhớ một bit có hai trạng thái ổn định Q = 0 hoặc Q = 1 và giữ trạng thái đến khi có tín hiệu đổi." },
  { term: "Flip-flop R'S' (chốt SR dùng NAND)", def: "Hai cổng NAND nối hồi tiếp chéo, ngõ vào S̄ và R̄ tích cực mức thấp: S̄ = 0 đặt Q = 1, R̄ = 0 xóa Q = 0, cả hai bằng 1 thì giữ." },
  { term: "Trạng thái cấm (Forbidden state)", def: "Tổ hợp ngõ vào làm hai ngõ ra không còn ngược nhau (ở flip-flop R'S': S̄ = R̄ = 0 cho Q = Q̄ = 1). Khi thả ngõ vào cùng lúc, trạng thái kế tiếp không đoán trước được." },
  { term: "Chống dội phím (Debounce)", def: "Dùng flip-flop R'S' để một công tắc cơ khí chỉ tạo một lần chuyển mức dù tiếp điểm nảy nhiều lần." },
  { term: "Giản đồ thời gian (Timing diagram)", def: "Đồ thị các tín hiệu logic theo thời gian, thời gian chạy từ trái sang phải." },
  { term: "Cạnh lên / cạnh xuống (Rising / Falling edge)", def: "Khoảnh khắc tín hiệu chuyển từ 0 lên 1 (↑) hoặc từ 1 xuống 0 (↓)." },
  { term: "Kích cạnh / kích mức (Edge / Level triggered)", def: "Flip-flop kích cạnh chỉ lấy ngõ vào và đổi trạng thái tại cạnh clock; mạch kích mức đổi trạng thái suốt thời gian E hoặc CK ở mức tích cực." },
  { term: "Mạch làm hẹp xung (Pulse narrower)", def: "Mạch dùng cổng và độ trễ truyền để biến xung rộng thành một xung rất hẹp ngay sau cạnh clock, cho phép kích cạnh." },
  { term: "Flip-flop JK", def: "Flip-flop có hai ngõ vào J, K: J=K=0 giữ, J=0 K=1 xóa, J=1 K=0 đặt, J=K=1 đảo trạng thái. Không có trạng thái cấm." },
  { term: "Đảo trạng thái (Toggle)", def: "Q đổi sang giá trị ngược lại: 0 thành 1 và 1 thành 0." },
  { term: "Chạy vòng (Race-around)", def: "Khi J=K=1 và xung clock quá rộng, Q đảo liên tục trong một xung. Khắc phục bằng kích cạnh." },
  { term: "PRE / CLR (ngõ vào không đồng bộ)", def: "PRE (Preset) đặt Q = 1, CLR (Clear) xóa Q = 0 ngay lập tức, không cần xung clock và được ưu tiên hơn các ngõ vào đồng bộ." },
  { term: "Phương trình đặc tính (Characteristic equation)", def: "Biểu thức cho Qₙ₊₁ theo Qₙ và các ngõ vào, ví dụ JK: Qₙ₊₁ = J·Q̄ₙ + K̄·Qₙ." },
  { term: "Bảng đặc tính (Characteristic table)", def: "Bảng liệt kê ngõ vào và Qₙ cùng Qₙ₊₁ tương ứng của một flip-flop." },
  { term: "Bảng kích thích (Excitation table)", def: "Bảng cho biết cần đặt ngõ vào nào để Q chuyển từ Qₙ sang Qₙ₊₁ mong muốn. Dùng khi thiết kế mạch đếm." },
  { term: "Flip-flop T (Toggle)", def: "Flip-flop có một ngõ vào T: T = 0 giữ, T = 1 đảo mỗi cạnh clock. Qₙ₊₁ = T ⊕ Qₙ. Với T = 1, tần số ngõ ra bằng một nửa tần số clock." },
  { term: "Chia tần số (Frequency division)", def: "Nối tầng n flip-flop T cho tần số ngõ ra bằng tần số clock chia 2ⁿ." },
  { term: "Flip-flop D", def: "Flip-flop có một ngõ vào D: sau cạnh clock, Qₙ₊₁ = D. Dùng để lưu dữ liệu." },
  { term: "Mạch chốt D (D latch)", def: "Mạch nhớ kích mức: khi E = 1, Q bám theo D (trong suốt); khi E = 0, Q giữ giá trị cuối cùng." },
  // Chương 7 — Mạch đếm
  { term: "Mạch đếm (Counter)", def: "Mạch tuần tự đếm số xung đưa vào ngõ CK; kết quả nằm ở các ngõ ra Q dưới dạng số nhị phân." },
  { term: "Mạch đếm không đồng bộ / mạch đếm gợn (Asynchronous / Ripple counter)", def: "Mạch đếm mà xung CK chỉ vào flip-flop đầu, ngõ ra của tầng trước làm xung CK cho tầng sau nên các flip-flop không đổi trạng thái cùng lúc." },
  { term: "Mạch đếm đồng bộ (Synchronous counter)", def: "Mạch đếm mà mọi flip-flop nhận chung một xung CK; các cổng logic quyết định flip-flop nào được lật ở mỗi xung." },
  { term: "Mạch đếm lên / mạch đếm xuống (Up / Down counter)", def: "Mạch đếm có trình tự tăng dần (0, 1, 2, …) hoặc giảm dần (15, 14, 13, …). Mạch lên/xuống có thêm tín hiệu chọn chiều đếm C = Ū/D." },
  { term: "Trình tự đếm (Count sequence)", def: "Dãy các trạng thái mà mạch đếm đi qua lần lượt, rồi lặp lại." },
  { term: "Trạng thái trung gian / thoáng qua (Transient state)", def: "Trạng thái xuất hiện rất ngắn khi các tầng của mạch không đồng bộ lật lần lượt, hoặc trạng thái reset/nạp lại tồn tại vài nano giây rồi bị xóa." },
  { term: "Mạch đếm mod M (Modulo-M counter)", def: "Mạch đếm có M trạng thái ổn định: đếm 0, 1, …, M − 1 rồi quay về 0. Cần ⌈log₂M⌉ flip-flop." },
  { term: "Trạng thái reset (Reset state)", def: "Trạng thái M mà khi mạch chạm tới thì cổng NAND kéo CLR̅ xuống 0 để xóa mạch về 0." },
  { term: "Mạch tự động reset khi cấp điện (Power-on reset)", def: "Mạch RC giữ CLR̅ (hoặc PRE̅) ở mức 0 khoảng 5RC sau khi bật nguồn, để mạch đếm luôn bắt đầu từ giá trị mong muốn." },
  { term: "Hằng số thời gian RC (RC time constant)", def: "Tích τ = R·C. Sau khoảng 5τ, tụ nạp qua R coi như đầy." },
  { term: "Thời gian trễ truyền (Propagation delay)", def: "Thời gian từ khi có cạnh CK đến khi ngõ ra của flip-flop đổi. Ở mạch không đồng bộ, trễ cộng dồn qua từng tầng nên giới hạn tần số CK tối đa." },
  { term: "Gai (Glitch)", def: "Trạng thái sai xuất hiện thoáng qua ở ngõ ra, ví dụ khi mạch không đồng bộ chuyển 0111 → 1000 và đi qua 0110, 0100, 0000." },
  { term: "Mạch đếm đặt trước số đếm (Presettable counter)", def: "Mạch đếm cho nạp một giá trị P3P2P1P0 bằng tín hiệu nạp song song PL, để đếm trong khoảng [a, b] bất kỳ." },
  { term: "Trạng thái nạp lại (Reload state)", def: "Trạng thái kế sau trạng thái cuối của khoảng đếm; khi mạch chạm tới nó, PL tích cực và nạp lại giá trị đặt trước." },
  { term: "Mạch đếm thập phân / BCD (Decade counter)", def: "Mạch đếm mod 10, đếm 0 đến 9 rồi về 0, dùng cho mỗi chữ số thập phân." },
  { term: "Ghép tầng mạch đếm (Counter cascading)", def: "Nối mạch đếm hàng đơn vị với hàng chục (và tiếp) để đếm nhiều chữ số, ví dụ 00–99." },
  { term: "74LS90 / 74LS92 / 74LS93", def: "IC đếm không đồng bộ: 74LS90 đếm mod 10 (BCD), 74LS92 đếm mod 12, 74LS93 đếm nhị phân 4 bit. Có chân MR (xóa) và MS (đặt 9) tùy loại." },
  { term: "74LS192 / 74LS193", def: "IC đếm đồng bộ lên/xuống có nạp song song, hai ngõ xung CPU (lên) và CPD (xuống), nạp song song PL̅ tích cực mức 0, và ngõ TCU̅/TCD̅ báo hết đếm." },
  { term: "TCU / TCD (Terminal count)", def: "Ngõ ra báo mạch đã đếm tới cuối khoảng lên (TCU) hoặc xuống (TCD), dùng để ghép tầng." },

  // Chương 8 — Thiết kế mạch đếm
  { term: "Bảng trạng thái của mạch đếm (State table)", def: "Bảng liệt kê trạng thái hiện tại Qₙ, trạng thái kế Qₙ₊₁ và các ngõ vào flip-flop cần có để đi từ Qₙ sang Qₙ₊₁." },
  { term: "Phương trình ngõ vào FF (Input equation)", def: "Biểu thức của ngõ vào flip-flop (T0, D1, J2, K2, …) theo các Q, rút gọn từ bảng trạng thái, ví dụ T2 = Q1Q0." },
  { term: "Trạng thái không dùng (Unused state)", def: "Trạng thái nhị phân không nằm trong trình tự đếm. Có thể điền X (không quan tâm) khi rút gọn." },
  { term: "Mạch tự khởi động (Self-starting)", def: "Mạch mà từ trạng thái không dùng bất kỳ đều tự đi về chu trình đếm chính sau một số xung." },
  { term: "Khóa (Lockout)", def: "Vòng trạng thái không dùng khép kín, không thoát về chu trình chính nếu không có tác động ngoài. Sửa bằng cách gán trạng thái kế cho các trạng thái thừa." },
  { term: "Sơ đồ chuyển trạng thái (State diagram)", def: "Sơ đồ vẽ mỗi trạng thái là một vòng tròn, mũi tên chỉ trạng thái kế. Phần mở rộng ngoài giáo trình." },
  { term: "Máy trạng thái hữu hạn (FSM)", def: "Mạch tuần tự có số trạng thái hữu hạn, mô tả bằng sơ đồ chuyển trạng thái và bảng trạng thái. Mạch đếm là một FSM đơn giản." },
  { term: "Vòng hồi tiếp nạp lại (Reload feedback)", def: "Đường đưa tín hiệu PL từ cổng giải mã trạng thái nạp lại về ngõ nạp song song, để mạch đếm đặt trước tự quay về giá trị P khi đếm hết khoảng." },
  { term: "Giải mã đầy đủ / rút gọn PL", def: "Giải mã đầy đủ: cổng tạo PL kiểm tra cả 4 bit của trạng thái nạp lại. Rút gọn: chỉ dùng những bit đủ phân biệt trạng thái nạp lại với mọi trạng thái đếm khác." },
  { term: "XNOR (⊙, cổng đồng nhất)", def: "Cổng cho ngõ ra 1 khi hai ngõ vào bằng nhau: A ⊙ B = NOT(A ⊕ B). Dùng trong phương trình ngõ vào, ví dụ D1 = Q1 ⊙ Q0 của mạch đếm xuống 2 bit dùng FF D." },
  { term: "LUT (Look-up table)", def: "Bảng tra cứu trong FPGA thực hiện một hàm logic bất kỳ của vài biến; thường đi kèm một flip-flop D." },

  // Chương 9 — Thanh ghi dịch
  { term: "Thanh ghi (Register)", def: "Nhóm flip-flop D dùng chung một xung CK để lưu một từ nhiều bit; mỗi flip-flop giữ một bit." },
  { term: "Thanh ghi dịch (Shift register)", def: "Thanh ghi mà mỗi xung CK làm các bit dịch sang flip-flop kề bên; bit mới vào ở một đầu, bit cũ ra ở đầu kia." },
  { term: "Nối tiếp / song song (Serial / Parallel)", def: "Nối tiếp: các bit đi lần lượt qua một dây, mỗi xung một bit. Song song: các bit đi cùng lúc qua nhiều dây." },
  { term: "SISO / SIPO / PISO / PIPO", def: "Bốn kiểu thanh ghi theo cách vào – ra: nối tiếp hay song song (S = Serial, P = Parallel; I = In, O = Out)." },
  { term: "Ngõ vào nối tiếp D_in / ngõ ra nối tiếp SO", def: "D_in: dây đưa từng bit vào flip-flop đầu của thanh ghi dịch. SO: ngõ ra của flip-flop cuối, nơi các bit lần lượt đi ra." },
  { term: "FIFO (vào trước – ra trước)", def: "Thứ tự dữ liệu của thanh ghi dịch SISO: bit đi vào trước sẽ ra trước. Bit vào ở xung k ra ở sau n − 1 xung nữa với thanh ghi n bit." },
  { term: "Ký hiệu khối SRG n", def: "Ký hiệu khối của thanh ghi dịch n bit, không vẽ chi tiết từng flip-flop." },
  { term: "Nạp song song (Parallel load)", def: "Đưa n bit vào n flip-flop cùng lúc trong một xung CK, thường nhờ tín hiệu chọn Shift/Load̅ điều khiển mạch chọn trước mỗi flip-flop." },
  { term: "Shift/Load̅", def: "Tín hiệu chọn chế độ của thanh ghi PISO: mức 0 là nạp song song, mức 1 là dịch." },
  { term: "Xoay (Rotate)", def: "Dịch có hồi tiếp: bit ra ở một đầu được đưa lại vào đầu kia nên không bit nào bị mất." },
  { term: "Thanh ghi dịch hai chiều (Bidirectional shift register)", def: "Thanh ghi dịch có tín hiệu R/L̅ chọn dịch phải hay dịch trái; trước mỗi flip-flop có mạch chọn 2 → 1." },
  { term: "Mạch đếm vòng (Ring counter)", def: "Thanh ghi dịch nối ngõ ra Q cuối về ngõ vào đầu; chỉ một flip-flop bằng 1 (mã one-hot), mạch có n trạng thái với n flip-flop." },
  { term: "Mã one-hot", def: "Mã trong đó mỗi lúc chỉ đúng một bit bằng 1, các bit còn lại bằng 0." },
  { term: "Mạch đếm Johnson (Johnson counter)", def: "Thanh ghi dịch nối ngõ ra Q̅ cuối về ngõ vào đầu; n flip-flop cho 2n trạng thái, mỗi xung chỉ đổi một bit." },
  { term: "Trạng thái không hợp lệ (Invalid state)", def: "Trạng thái nằm ngoài vòng đếm chính của mạch đếm vòng hoặc Johnson; nếu khởi động sai, mạch có thể chạy mãi trong vòng sai nên cần khởi động bằng PRE̅/CLR̅." },
  { term: "74LS164", def: "Thanh ghi dịch 8 bit nối tiếp vào – song song ra, có hai ngõ vào nối tiếp A, B (AND với nhau) và chân xóa MR̅." },
  { term: "74LS194", def: "Thanh ghi dịch đa năng 4 bit: hai chân S₁S₀ chọn giữ, dịch phải, dịch trái hoặc nạp song song; có chân xóa MR̅." },

  // Chương 10 — Đặc tính IC số TTL, CMOS
  { term: "Họ IC logic (Logic family)", def: "Nhóm IC số cùng công nghệ chế tạo và cùng đặc tính điện, ví dụ TTL và CMOS." },
  { term: "V_IL(max), V_IH(min), V_OL(max), V_OH(min)", def: "Bốn mức điện áp quy định cho ngõ vào và ngõ ra: ngõ vào hiểu là 0 khi ≤ V_IL(max), hiểu là 1 khi ≥ V_IH(min); ngõ ra mức 0 không vượt V_OL(max), mức 1 không thấp hơn V_OH(min)." },
  { term: "Lề nhiễu (Noise margin)", def: "Độ chênh lệch điện áp mà cổng còn chịu được trước khi đọc sai: V_NH = V_OH(min) − V_IH(min), V_NL = V_IL(max) − V_OL(max)." },
  { term: "Cổng thúc / cổng tải (Driver / Load)", def: "Cổng thúc là cổng có ngõ ra nối tới ngõ vào của cổng khác; cổng nhận tín hiệu đó là cổng tải." },
  { term: "Công suất tiêu tán P_D (Power dissipation)", def: "Công suất IC tiêu thụ từ nguồn: P_D = V_CC · I_CC, với I_CC là dòng trung bình của I_CCH và I_CCL." },
  { term: "Tích công suất – tốc độ (Speed-power product)", def: "Tích của trễ truyền trung bình và công suất tiêu tán, đơn vị pJ; càng nhỏ càng tốt." },
  { term: "Hệ số tải (Fan-out)", def: "Số ngõ vào cổng tải tối đa mà một ngõ ra nối được mà vẫn giữ đúng mức logic; lấy giá trị nhỏ hơn giữa mức cao và mức thấp." },
  { term: "Dòng cấp ra / dòng nhận vào (Source / Sink)", def: "Cổng cấp dòng chảy ra ngoài khi ngõ ra ở mức 1 (I_OH); cổng nhận dòng chảy vào khi ngõ ra ở mức 0 (I_OL)." },
  { term: "Bảng thông số (Datasheet)", def: "Tài liệu của nhà sản xuất ghi các thông số điện, thời gian và giới hạn sử dụng của IC." },
  { term: "MOSFET kênh n / kênh p", def: "Transistor dùng như công tắc điều khiển bằng điện áp ở cực cổng G: kênh n dẫn khi G ở mức cao, kênh p dẫn khi G ở mức thấp." },
  { term: "Cổng CMOS (Complementary MOS)", def: "Cổng gồm mạng MOSFET kênh p kéo ngõ ra lên V_DD và mạng kênh n kéo xuống GND, ở mỗi trạng thái chỉ một mạng dẫn." },
  { term: "Totem-pole (cột chạm)", def: "Kiểu ngõ ra có hai transistor trên và dưới, chủ động kéo lên hoặc kéo xuống; không được nối chung hai ngõ ra này." },
  { term: "Ngõ ra để hở (Open-collector / Open-drain)", def: "Ngõ ra chỉ có transistor kéo xuống, kéo lên nhờ điện trở ngoài; nhiều ngõ ra có thể nối chung một dây." },
  { term: "Điện trở kéo lên (Pull-up resistor)", def: "Điện trở nối từ ngõ ra để hở lên nguồn, đưa dây về mức 1 khi không có transistor nào kéo xuống." },
  { term: "Wired-AND (AND dây nối)", def: "Nối chung các ngõ ra để hở: dây ở mức 1 chỉ khi mọi ngõ ra đều không kéo xuống." },
  { term: "Ngõ ra ba trạng thái (Tri-state) / Z", def: "Ngõ ra có mức 0, mức 1 và trạng thái tổng trở cao Z (như ngắt khỏi mạch) khi chân cho phép không tích cực, nên nhiều cổng dùng chung một bus." },
  { term: "Bus", def: "Nhóm dây dùng chung để nhiều thiết bị truyền dữ liệu; tại mỗi lúc chỉ một thiết bị được phép ghi lên bus." },

  // Chương 11 — Mạch dao động, đơn ổn, 555 (tùy chọn)
  { term: "Mạch dao động (Oscillator)", def: "Mạch tự tạo tín hiệu lặp đi lặp lại (thường là sóng vuông) mà không cần tín hiệu vào." },
  { term: "Mạch đa hài (Multivibrator)", def: "Mạch có ngõ ra chỉ ở hai mức: lưỡng ổn (hai trạng thái bền), đơn ổn (một trạng thái bền) và không trạng thái bền (không có trạng thái bền nào, tự dao động)." },
  { term: "Dao động vòng (Ring oscillator)", def: "Số lẻ cổng NOT nối vòng tròn; tín hiệu đi quanh vòng và đảo mãi nên ngõ ra dao động với chu kỳ T = 2n·t_p." },
  { term: "Schmitt trigger", def: "Cổng có hai ngưỡng khác nhau (V_T+ khi tăng, V_T− khi giảm) nên bỏ qua nhiễu và dùng được trong mạch dao động RC." },
  { term: "Trễ (Hysteresis)", def: "Hiện tượng ngưỡng chuyển mức khi tín hiệu tăng khác ngưỡng khi tín hiệu giảm; khoảng chênh gọi là độ rộng vòng trễ." },
  { term: "Hệ số công tác (Duty cycle, D)", def: "Tỉ lệ thời gian sóng vuông ở mức 1 trong một chu kỳ: D = t_H / T, thường tính theo %." },
  { term: "Hằng số thời gian τ = RC", def: "Thời gian đặc trưng để tụ nạp hoặc xả qua điện trở; sau khoảng τ điện áp tụ đã đi được khoảng 63% quãng đường tới giá trị đích." },
  { term: "Vi mạch 555 (555 timer)", def: "IC 8 chân gồm cầu phân áp, hai mạch so sánh, một flip-flop RS và transistor xả; dùng tạo dao động hoặc xung đơn ổn." },
  { term: "SS1 / SS2 (mạch so sánh của 555)", def: "SS1 so điện áp tụ với ngưỡng trên 2/3 V_CC và đặt lại flip-flop; SS2 so với ngưỡng dưới 1/3 V_CC và đặt flip-flop lên." },
  { term: "Transistor xả (Discharge transistor)", def: "Transistor trong 555 nối vào chân 7, khi dẫn thì xả nhanh tụ ngoài về mass." },
  { term: "Mạch đơn ổn (Monostable, one-shot)", def: "Mạch có một trạng thái bền; khi có xung kích thì chuyển sang trạng thái không bền trong khoảng thời gian T rồi tự trở về." },
  { term: "Xung kích (Trigger pulse)", def: "Xung ngắn đưa vào mạch đơn ổn để bắt đầu một xung ra; ở 555 đó là xung âm xuống dưới 1/3 V_CC tại chân 2." },
  { term: "Độ rộng xung (Pulse width)", def: "Thời gian ngõ ra mạch đơn ổn ở mức 1; ở 555 là T = RC·ln3 ≈ 1,1RC." },

  // Chương 12 — Bộ nhớ bán dẫn
  { term: "Tế bào nhớ (Memory cell)", def: "Linh kiện nhỏ nhất lưu 1 bit trong bộ nhớ." },
  { term: "Ô nhớ / từ nhớ (Memory location, word)", def: "Nhóm bit có chung một địa chỉ, được đọc hoặc ghi cùng lúc." },
  { term: "Địa chỉ bộ nhớ (Address)", def: "Số thứ tự của một ô nhớ; N đường địa chỉ chọn được 2^N ô." },
  { term: "Dung lượng bộ nhớ (Capacity)", def: "Số ô × số bit mỗi ô, ví dụ 32K × 8; K = 2^10, M = 2^20, G = 2^30." },
  { term: "Bus địa chỉ / dữ liệu / điều khiển", def: "Ba nhóm dây nối bộ nhớ với bộ xử lý: địa chỉ chọn ô, dữ liệu mang bit, điều khiển báo đọc hay ghi." },
  { term: "RAM / ROM", def: "RAM đọc và ghi được nhưng thường mất dữ liệu khi mất điện; ROM chỉ để đọc và giữ dữ liệu khi mất điện." },
  { term: "Bộ nhớ bay hơi / không bay hơi (Volatile / Non-volatile)", def: "Bay hơi: mất dữ liệu khi mất điện (SRAM, DRAM). Không bay hơi: giữ dữ liệu khi mất điện (ROM, Flash)." },
  { term: "SRAM / DRAM", def: "SRAM (RAM tĩnh) giữ bit bằng mạch hai cổng NOT nên không cần làm tươi; DRAM (RAM động) giữ bit bằng điện tích trên tụ nên phải làm tươi định kỳ." },
  { term: "CS̅ / WE̅ / OE̅", def: "Ba chân điều khiển tích cực mức thấp của chip nhớ: chọn chip, cho phép ghi và cho phép xuất dữ liệu." },
  { term: "Ngõ vào/ra I/O hai chiều", def: "Chân dữ liệu dùng chung cho cả đọc (ra) và ghi (vào) để tiết kiệm chân." },
  { term: "Xung đột bus (Bus contention)", def: "Hai ngõ ra cùng lái một dây ở hai mức khác nhau, gây dòng lớn và mức điện áp không xác định." },
  { term: "Chu kỳ đọc / ghi (t_RC, t_WC)", def: "Khoảng thời gian tối thiểu của một thao tác đọc hoặc ghi; số lần truy xuất mỗi giây là 1/t_RC." },
  { term: "Thời gian truy xuất (t_AQ, t_EQ, t_GQ, t_a)", def: "Thời gian từ khi một tín hiệu vào (địa chỉ, chọn chip, cho phép xuất) hợp lệ đến khi dữ liệu ra hợp lệ; dữ liệu ra hợp lệ khi tất cả đã thỏa." },
  { term: "Thời gian thiết lập / giữ (Setup / Hold)", def: "Khoảng thời gian dữ liệu phải ổn định trước và sau cạnh hoặc mức quyết định của tín hiệu ghi." },
  { term: "SRAM đồng bộ (Synchronous SRAM)", def: "SRAM có thanh ghi chốt địa chỉ theo cạnh clock CK; gồm loại flow-through và pipelined." },
  { term: "Truy xuất burst (Burst)", def: "Đọc liên tiếp nhiều ô có địa chỉ tăng dần chỉ sau một địa chỉ ban đầu, nhờ bộ đếm địa chỉ bên trong." },
  { term: "Bộ nhớ cache", def: "Bộ nhớ nhỏ, nhanh đặt gần bộ xử lý, giữ bản sao dữ liệu hay dùng; tìm thấy là trúng (hit), không thấy là trượt (miss)." },
  { term: "Tế bào DRAM 1T1C", def: "Tế bào gồm một transistor và một tụ; bit được lưu bằng điện tích trên tụ, đọc thì làm mất điện tích nên mạch phải ghi lại." },
  { term: "Làm tươi (Refresh)", def: "Đọc rồi ghi lại từng hàng DRAM trước khi điện tích rò mất; có thể tập trung (burst) hoặc phân tán (distributed)." },
  { term: "Đa hợp địa chỉ RAS̅/CAS̅", def: "Gửi địa chỉ hàng rồi địa chỉ cột qua cùng các chân, chốt bằng RAS̅ và CAS̅, để giảm một nửa số chân địa chỉ." },
  { term: "Đọc theo trang (Page mode)", def: "Giữ nguyên địa chỉ hàng, chỉ đổi địa chỉ cột để đọc nhanh các ô cùng hàng; FPM, EDO, BEDO là các dạng phát triển." },
  { term: "ROM mặt nạ (Mask ROM)", def: "ROM được lập trình ngay khi chế tạo; không sửa được." },
  { term: "Bảng tra (Look-up table, LUT)", def: "Bảng lưu sẵn đầu ra cho mọi tổ hợp đầu vào; ROM dùng làm bảng tra để thực hiện mạch tổ hợp." },
  { term: "Mã quá 3 (Excess-3)", def: "Mã BCD cộng thêm 3 vào mỗi chữ số thập phân." },
  { term: "PROM / EPROM / EEPROM", def: "ROM lập trình được: PROM đốt cầu chì một lần; EPROM xóa bằng tia cực tím; EEPROM xóa bằng điện." },
  { term: "Cổng nổi (Floating gate)", def: "Lớp dẫn cách điện bao quanh giữ electron trong tế bào EPROM, EEPROM, Flash; có electron thì tế bào không dẫn khi đọc." },
  { term: "Bộ nhớ Flash", def: "Bộ nhớ không bay hơi, xóa theo khối bằng điện, mật độ cao, ghi được ngay trong hệ thống." },
  { term: "Mở rộng độ rộng từ", def: "Nối song song nhiều chip: chung địa chỉ và điều khiển, mỗi chip lái một nhóm bit dữ liệu riêng." },
  { term: "Mở rộng dung lượng (Depth expansion)", def: "Dùng bit địa chỉ cao qua NOT hoặc decoder để chọn chip; các chip chung bus dữ liệu nhờ ngõ ra ba trạng thái." },
  { term: "Bank bộ nhớ / bản đồ bộ nhớ (Memory map)", def: "Bank là hàng chip được chọn cùng lúc; bản đồ bộ nhớ cho biết dải địa chỉ của từng bank." },
];

export function renderDictionary(container) {
  clear(container);
  const inner = el("div", { class: "content-inner" });
  container.appendChild(inner);
  inner.appendChild(el("h1", { text: "Bảng Chú Giải" }));
  inner.appendChild(
    el("p", { class: "text-2", text: "Định nghĩa ngắn gọn, dễ hiểu cho các thuật ngữ quan trọng trong chương này." }),
  );

  const search = el("input", {
    class: "input input-mono",
    type: "text",
    placeholder: "Tìm thuật ngữ…",
    style: { maxWidth: "320px", marginBottom: "16px" },
  });
  inner.appendChild(search);
  const list = el("div", { class: "stack" });
  inner.appendChild(list);

  function rerender() {
    const q = search.value.trim().toLowerCase();
    clear(list);
    TERMS.filter((t) => !q || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q)).forEach((t) => {
      list.appendChild(
        el("div", { class: "card" }, [
          el("div", { style: { fontWeight: "600", marginBottom: "4px" }, text: t.term }),
          el("div", { class: "text-2", text: t.def }),
        ]),
      );
    });
    if (!list.children.length) {
      list.appendChild(el("div", { class: "alert alert-info", text: "Không tìm thấy thuật ngữ nào khớp." }));
    }
  }
  search.addEventListener("input", rerender);
  rerender();
}
