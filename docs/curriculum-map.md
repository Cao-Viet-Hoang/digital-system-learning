# Bản đồ giáo trình ↔ bài học

Nguồn: `Giáo trình KTS - new.pdf` (435 trang, bản scan). Mục lục lấy từ trang PDF 6–15 (mục lục in) và bookmark của PDF.

**Cách đọc số trang:** cột "Trang PDF" là chỉ số trang PDF (dùng được với `render_pdf_pages.py`). Chương 1–11: trang PDF = trang in + 1. Chương 12–14: trang PDF = trang in + 2. Sai lệch ±1 là bình thường; nếu render ra trang sai thì thử trang kề bên.

**Cột "Bài":** số bài trong `js/lessons/`; "—" nghĩa là chưa có bài. Việc ánh xạ mục con → bài ở C1–C4 được suy từ tên bài, chưa đối chiếu nội dung từng bài. Cập nhật file này mỗi khi thêm bài.

## Chương 1. Các khái niệm – Hệ thống số – Các loại mã (PDF 18)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 20 | — |
| II. Đại lượng số và tương tự | 20 | 01 |
| – 1. Hệ thống điện tử tương tự | 21 | 01 |
| – 2. Hệ thống điện tử số | 21 | 01 |
| – 3. Hệ thống tổng hợp gồm cả số và tương tự | 22 | 02 |
| – 4. Ưu điểm của hệ thống số so với tương tự | 22 | 01 |
| III. Số nhị phân, mức logic, dạng sóng tín hiệu số | 24 | |
| – 1. Số nhị phân | 24 | 03 |
| – 2. Các mức logic | 24 | 04 |
| – 3. Dạng sóng tín hiệu số | 25 | 05 |
| IV. Các hệ thống số | 26 | |
| – 1. Thập phân | 26 | 06 |
| – 2. Nhị phân | 26 | 07 |
| – 3. Thập lục phân | 28 | 08 |
| – 4. Chuyển đổi giữa nhị phân, thập phân, thập lục phân | 30 | 09 |
| V. Các loại mã | 32 | |
| – 1. Mã BCD | 32 | 10 |
| – 2. Mã Gray | 34 | 11 |
| – 3. Chuyển nhị phân → Gray | 35 | 11 |
| – 4. Chuyển Gray → nhị phân | 36 | 11 |
| – 5. Mã ASCII | 36 | 12 |
| VI. Bài tập | 37 | — |

## Chương 2. Cổng logic – Các định lý – Thiết kế mạch (PDF 40)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 42 | — |
| II. Các cổng logic | 42 | |
| – 1. OR | 42 | 13 |
| – 2. AND | 43 | 13 |
| – 3. NOT (inverter) | 44 | 13 |
| – 4. NOR = OR + NOT | 44 | 14 |
| – 5. NAND = AND + NOT | 45 | 14 |
| – 6. EX-OR (XOR) | 45 | 14 |
| – 7. EX-NOR (XNOR) | 46 | 14 |
| III. Biểu diễn mạch điện logic – Tính giá trị ngõ ra | 47 | |
| – 1. Biểu diễn các mạch điện | 47 | 15 |
| – 2. Tính giá trị ngõ ra của mạch số | 49 | 15 |
| IV. Các định lý logic | 49 | |
| – 1. Các định lý | 49 | 16 |
| – 2. Ứng dụng để đơn giản biểu thức | 52 | 16 |
| – 3. Định lý De Morgan | 52 | 16 |
| – 4. Ứng dụng định lý De Morgan | 52 | 16 |
| V. Sự đa năng của NAND, NOR | 54 | 17 |
| VI. Thiết kế mạch tổ hợp | 55 | 18 |
| VII. Bìa Karnaugh | 58 | |
| – 1. Xây dựng bìa Karnaugh | 58 | 19 |
| – 2. Cách đơn giản bìa Karnaugh theo hàm SOP | 63 | 20 |
| – 3. Đơn giản bìa Karnaugh | 64 | 20 |
| – 4. Cách đơn giản bìa Karnaugh theo hàm POS | 71 | 21 |
| – 5. Đơn giản bìa Karnaugh theo hàm POS | 71 | 21 |
| VIII. Bài tập | 72 | — |

## Chương 3. Mạch mã hóa – Mạch giải mã (PDF 84)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 85 | — |
| II. Mạch mã hóa (Encoder) | 85 | 22 |
| – 1. Mã hóa 4→2, ngõ vào tích cực mức 1 | 86 | 22 |
| – 2. Mã hóa 8→3, ngõ vào tích cực mức thấp | 87 | 22 |
| – 3. Vi mạch mã hóa 10→4, 74LS148 | 88 | 22 |
| III. Mạch giải mã (Decoder) | 89 | 23 |
| – 1. Giải mã 2→4, ngõ ra tích cực mức 1 | 90 | 23 |
| – 2. Giải mã 2→4, ngõ ra mức 1, có 1 tín hiệu cho phép E | 91 | 23 |
| – 3. Giải mã 2→4, ngõ ra mức 1, có 2 tín hiệu cho phép E1, E2̅ | 92 | 23 |
| – 4. Giải mã 2→4, ngõ ra mức 0, có 2 tín hiệu cho phép E1, E2̅ | 94 | 23 |
| IV. Mạch giải mã LED 7 đoạn | 95 | 24 |
| – 1. Giới thiệu | 95 | 24 |
| – 2. Cấu tạo LED 7 đoạn | 95 | 24 |
| – 3. Hình ảnh LED 7 đoạn | 96 | 24 |
| – 4. Tên các đoạn | 97 | 24 |
| – 5. Mạch giải mã LED 7 đoạn loại anode chung | 97 | 24 |
| V. Bài tập | 100 | — |

## Chương 4. Đa hợp – Giải đa hợp – So sánh – Chẵn lẻ (PDF 104)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 106 | — |
| II. Mạch đa hợp | 106 | 25 |
| – 1. Đa hợp 2 kênh ngõ vào | 107 | 25 |
| – 2. Đa hợp 4 kênh ngõ vào | 108 | 25 |
| III. Mạch giải đa hợp | 109 | 26 |
| – 1. Giải đa hợp 2 kênh ra | 110 | 26 |
| – 2. Giải đa hợp 4 kênh ra | 111 | 26 |
| IV. Ghép các mạch giải mã, đa hợp | 112 | 27 |
| – 1. Yêu cầu số 1 | 113 | 27 |
| – 2. Yêu cầu số 2 | 115 | 27 |
| – 3. Yêu cầu số 3 | 117 | 27 |
| V. Mạch so sánh | 119 | 28 |
| – 1. So sánh 2 số nhị phân 2 bit | 119 | 28 |
| – 2. So sánh 2 số nhị phân 2 bit có chức năng mở rộng | 122 | 28 |
| VI. Kiểm tra chẵn lẻ – Parity | 124 | 29 |
| – 1. Máy phát (máy tính) tạo bit kiểm tra chẵn | 126 | 29 |
| – 2. Máy thu (modem, máy in) tạo bit kiểm tra chẵn | 127 | 29 |
| VII. Bài tập | 129 | — |

## Chương 5. Mạch cộng trừ nhân chia số nhị phân, BCD, HEX (PDF 134)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 135 | — |
| II. Cộng trừ nhân chia số nhị phân | 135 | 30–39 |
| – 1. Mạch cộng số nhị phân không dấu (half/full adder, ripple-carry) | 135 | 30–33 |
| – 2. Cộng số nhị phân có dấu (bù 1, bù 2, tràn số) | 140 | 34–35 |
| – 3. Mạch trừ số nhị phân | 145 | 36–37 |
| – 4. Mạch nhân hai số nhị phân | 148 | 38 |
| – 5. Mạch chia hai số nhị phân | 153 | 39 |
| III. Chuyển đổi giữa nhị phân và BCD | 154 | 40 |
| – 1. Phương pháp chia cho 10 lấy số dư | 154 | 40 |
| – 2. Phương pháp dịch trái | 155 | 40 |
| – 3. Chuyển BCD sang nhị phân | 157 | 40 |
| IV. Cộng trừ số thập lục phân | 157 | 41 |
| – 1. Cộng số hex | 157 | 41 |
| – 2. Trừ số hex | 158 | 41 |
| V. Mạch cộng trừ số BCD | 159 | 42–43 |
| – 1. Cộng hai số BCD | 159 | 42 |
| – 2. Xây dựng mạch cộng hai số BCD | 160 | 42 |
| – 3. Trừ hai số BCD | 162 | 43 |
| VI. Bài tập | 164 | — |

## Chương 6. Flip-flop (PDF 168)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 169 | — |
| II. Flip-flop RS | 169 | 44–46 |
| – 1. Flip-flop R'S' dùng cổng NAND | 169 | 44 |
| – 2. Flip-flop RS có tín hiệu cho phép/cấm đổi trạng thái | 171 | 45 |
| – 3. Flip-flop RS hoạt động với xung CK | 175 | 46 |
| III. Flip-flop JK | 176 | 47–49 |
| – 1. Flip-flop JK | 176 | 47 |
| – 2. JK có các tín hiệu không đồng bộ | 179 | 48 |
| – 3. Các dạng khác của tín hiệu không đồng bộ | 181 | 48 |
| – 4. Thiết lập phương trình đặc tính cho JK | 183 | 49 |
| IV. Flip-flop T | 186 | 50 |
| – 1. Flip-flop T | 186 | 50 |
| – 2. Phương trình đặc tính FF T | 187 | 50 |
| V. Flip-flop D | 187 | 51 |
| – 1. Flip-flop D | 187 | 51 |
| – 2. Phương trình đặc tính FF D | 188 | 51 |
| VI. Mạch chốt (latch) | 188 | 51 |
| VII. Bài tập | 190 | — |

## Chương 7. Mạch đếm (PDF 196)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 198 | 52 |
| II. Mạch đếm nhị phân không đồng bộ | 198 | 52–53 |
| – 1. Đếm nhị phân 4 bit KĐB, đếm lên, FFT cạnh xuống | 198 | 52 |
| – 2. Đếm nhị phân 4 bit KĐB, đếm xuống | 202 | 53 |
| III. Mạch đếm không đồng bộ MOD M | 204 | 54 |
| – 1. Đếm lên KĐB, mod 10 | 205 | 54 |
| – 2. Đếm lên KĐB, mod 20 | 206 | 54 |
| IV. Mạch tự động reset | 206 | 55 |
| – 1. Đếm nhị phân 4 bit, đếm lên | 207 | 55 |
| – 2. Đếm nhị phân 4 bit, đếm xuống | 207 | 55 |
| – 3. Đếm lên, mod 10 | 208 | 55 |
| – 4. Đếm nhị phân 4 bit, đếm lên (biến thể) | 208 | 55 |
| – 5. Đếm 4 bit có trạng thái bắt đầu khi cấp điện là 1000b | 209 | 55 |
| V. Mạch đếm đồng bộ | 209 | 56–57 |
| – 1. Đếm nhị phân 4 bit ĐB, đếm lên | 210 | 56 |
| – 2. Đếm nhị phân 4 bit ĐB, đếm xuống | 217 | 57 |
| – 3. Đếm lên/xuống, có tín hiệu chọn UD | 218 | 57 |
| VI. Mạch đếm đặt trước số đếm | 219 | 58 |
| – 1. Đếm đặt trước – đếm lên | 219 | 58 |
| – 2. Đếm đặt trước – đếm xuống | 222 | 58 |
| VII. Bài tập | 224 | — |
| VIII. Giới thiệu các IC (theo bookmark) | 229 | 59 |

## Chương 8. Thiết kế mạch đếm (PDF 234)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 235 | — |
| II. Thiết kế mạch đếm | 235 | 60–63 |
| – 1. Thiết kế đếm nhị phân 4 bit ĐB, đếm lên, dùng FFT | 235 | 60 |
| – 2. Thiết kế đếm nhị phân 4 bit ĐB, đếm xuống, dùng FFT | 239 | 61 |
| – 3. Thiết kế đếm mod 10 ĐB, đếm lên, dùng FFT | 243 | 62 |
| – 4. Thiết kế đếm nhị phân 3 bit ĐB, đếm lên, dùng FFD | 246 | 63 |
| III. Bài tập (FF JK, trình tự tùy ý, sơ đồ trạng thái: phần mở rộng ngoài giáo trình) | 249 | 64–65 |

## Chương 9. Thanh ghi dịch (PDF 250)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 251 | 66 |
| II. Các chức năng cơ bản của thanh ghi dịch | 251 | 66 |
| III. Vào nối tiếp – ra nối tiếp (SISO) | 252 | 67 |
| IV. Vào nối tiếp – ra song song (SIPO) | 257 | 68 |
| V. Vào song song – ra nối tiếp (PISO) | 258 | 69 |
| VI. Vào song song – ra song song (PIPO) | 259 | 69 |
| VII. Thanh ghi dịch hai chiều | 260 | 70 |
| – 1. Mạch đếm Johnson | 261 | 72 |
| – 2. Mạch đếm vòng (ring counter) | 263 | 71 |
| VIII. Bài tập | 265 | — |
| X. Giới thiệu các IC (theo bookmark) | 268 | 73 |

## Chương 10. Đặc tính IC số họ TTL, CMOS và mạch giao tiếp (PDF 272)

Thiên về điện tử; dùng khi muốn mở rộng, không bắt buộc cho người học lần đầu.

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 273 | — |
| II. Các thông số và đặc tính hoạt động cơ bản | 273 | — |
| – 1. Nguồn cung cấp DC | 273 | — |
| – 2. Mức điện áp logic họ CMOS | 275 | 74 |
| – 3. Mức điện áp logic họ TTL | 276 | 74 |
| – 4. Miền nhiễu | 276 | 74 |
| – 5. Lề nhiễu | 277 | 74 |
| – 6. Công suất tiêu tán | 278 | 75 |
| – 7. Thời gian trì hoãn truyền | 280 | 75 |
| – 8. Tích công suất và tốc độ | 281 | 75 |
| – 9. Tải và hệ số tải | 282 | 75 |
| III. Các mạch điện họ CMOS | 284 | — |
| – 1. Transistor MOSFET | 284 | 76 |
| – 2. Cổng NOT dùng MOSFET | 285 | 76 |
| – 3. Cổng NAND dùng MOSFET | 286 | 76 |
| – 4. Cổng NOR dùng MOSFET | 287 | 76 |
| – 5. Cổng với cực máng để hở | 287 | 76 |
| – 6. Cổng CMOS ba trạng thái | 288 | 76 |
| – 7. Các tình huống phòng ngừa khi dùng CMOS | 289 | 76 |
| IV. Các mạch điện họ TTL | 290 | — |
| – 1. Transistor BJT | 290 | — |
| – 2. Cổng NOT họ TTL | 291 | — |
| – 3. Cổng NAND họ TTL | 292 | — |
| – 4. Cổng TTL cực thu để hở | 294 | 76 |
| – 5. Cổng TTL ba trạng thái | 294 | 76 |
| – 6. Họ TTL Schottky | 295 | — |
| V. Các vấn đề thực tế khi dùng IC họ TTL | 296 | — |
| – 1. Dòng vào và dòng ra | 296 | 75 |
| – 2. Cổng cực thu để hở nối theo hàm AND | 298 | 76 |
| – 3. Kết nối các ngõ ra Totem-pole | 301 | 76 |
| – 4. Mạch đệm/thúc cực thu để hở | 301 | 76 |
| – 5. Các ngõ vào TTL không sử dụng | 303 | 76 |
| VI. So sánh hiệu suất CMOS và TTL | 305 | 75 |
| VII. Họ IC ECL | 306 | — |
| VIII. Họ IC PMOS, NMOS, E²CMOS | 307 | — |
| – 1. Họ PMOS | 307 | — |
| – 2. Họ NMOS | 308 | — |
| – 3. Họ E²CMOS | 309 | — |
| IX. Bài tập | 310 | — |

## Chương 11. Mạch định thời, dao động, đơn ổn (PDF 318)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 319 | — |
| II. Mạch dao động logic | 319 | 77 |
| – 1. Dao động tạo hai tín hiệu đối xứng dùng NAND | 319 | 77 |
| – 2. Dao động dùng NOT Schmitt trigger | 321 | 77 |
| – 3. Dao động dùng cổng NAND | 325 | 77 |
| – 4. Dao động vòng tròn dùng cổng NOT | 326 | 77 |
| – 5. Dao động dùng thạch anh | 328 | — |
| III. Mạch đơn ổn (monostable) | 328 | 79 |
| – 1. Đơn ổn dùng NAND | 328 | 79 |
| – 2. Đơn ổn dùng NOR | 330 | 79 |
| – 3. Đơn ổn dùng IC 74LS121 | 332 | 79 |
| IV. Khảo sát vi mạch 555 | 332 | 78 |
| – 1. Cấu trúc vi mạch 555 | 332 | 78 |
| – 2. Mạch dao động dùng 555 | 334 | 78 |
| – 3. Mạch đơn ổn dùng 555 | 340 | 79 |
| V. Bài tập | 344 | — |

## Chương 12. Bộ nhớ (PDF 347)

Số trang in của mục III (ROM) trong mục lục bị lộn thứ tự; trang PDF dưới đây chỉ là ước lượng.

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Bộ nhớ bán dẫn | 349 | 80 |
| – 1. Ma trận bộ nhớ bán dẫn | 349 | 80 |
| – 2. Địa chỉ và dung lượng bộ nhớ | 350 | 80 |
| – 3. Hoạt động cơ bản của bộ nhớ | 350 | 81 |
| – 4. Bộ nhớ RAM và ROM | 353 | 81 |
| II. Bộ nhớ RAM | 353 | 82 |
| – 1. Họ bộ nhớ RAM | 353 | 82 |
| – 2. RAM tĩnh (SRAM) | 355 | 82 |
| – 3. Tổ chức SRAM không đồng bộ | 359 | 83, 84 |
| – 4. Tổ chức cơ bản SRAM đồng bộ | 363 | 85 |
| – 5. Tăng địa chỉ SRAM đồng bộ | 364 | 85 |
| – 6. Bộ nhớ cache | 365 | 85 |
| – 7. Tế bào nhớ DRAM | 366 | 86 |
| – 8. Các loại DRAM | 371 | 87 |
| III. Bộ nhớ ROM | 372 | 88 |
| – 1. Họ ROM | 372 | 88 |
| – 2. ROM mặt nạ | ~380 | 88 |
| – 3. ROM đơn giản | ~380 | 88, 89 |
| – 4. Tổ chức bên trong ROM | ~383 | 90 |
| – 5. Thời gian truy xuất ROM | ~384 | 90 |
| – 6. ROM lập trình được (PROM) | ~378 | 91 |
| – 7. EPROM | ~380 | 91 |
| IV. Bộ nhớ Flash | 382 | 92 |
| – 1. Tế bào nhớ Flash | 383 | 92 |
| – 2. Hoạt động cơ bản | 383 | 92 |
| – 3. Ma trận bộ nhớ Flash | 385 | 92 |
| – 4. So sánh Flash với ROM, EPROM, EEPROM | 385 | 92 |
| – 5. So sánh Flash với SRAM | 386 | 92 |
| – 6. So sánh Flash với DRAM | 386 | 92 |
| V. Mở rộng bộ nhớ | 387 | 93, 94 |
| – 1. Mở rộng từ dữ liệu | 387 | 93 |
| – 2. Mở rộng từ dung lượng bộ nhớ | 389 | 94 |
| VI. Bài tập | 391 | — |

## Chương 13. Chuyển đổi số sang tương tự – DAC (PDF 397)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 398 | 95 |
| II. Mạch chuyển đổi số sang tương tự | 398 | 95 |
| – 1. DAC có trị số điện trở khác nhau | 398 | 96 |
| – 2. DAC có trị số điện trở R/2R | 400 | 97 |
| – 3. Vi mạch DAC MC1408 | 404 | 98 |
| – 4. Ứng dụng MC1408 làm mạch tạo xung răng cưa | 407 | 98 |
| – 5. MC1408 ở vùng điện áp lưỡng cực (âm và dương) | 409 | 99 |
| – 6. Các thông số hoạt động của DAC | 412 | 100 |
| III. Bài tập | 416 | — |

## Chương 14. Chuyển đổi tương tự sang số – ADC (PDF 417)

| Mục | Trang PDF | Bài |
|---|---|---|
| I. Giới thiệu | 418 | — |
| II. Mạch chuyển đổi tín hiệu sang số | 422 | — |
| – 1. ADC bậc thang (stair-step ramp) | 422 | — |
| – 2. ADC xấp xỉ liên tiếp (successive approximation) | 424 | — |
| – 3. ADC hai độ dốc (dual slope) | 426 | — |
| – 4. ADC Flash | 430 | — |
| III. Bài tập | 431 | — |

## Khoảng trống so với CLAUDE.md

- **Số có dấu** (sign-magnitude, bù 1, bù 2) và **tràn số**: chưa có bài; giáo trình dạy ở C5 II.2 (PDF 140). Nên học trước bộ cộng/trừ.
- **FSM** (state diagram/state table): không có chương riêng trong giáo trình; gần nhất là C8 (thiết kế mạch đếm). Có thể cần bài bổ sung ngoài giáo trình.
- **Latch** (CLAUDE.md liệt kê riêng): giáo trình chỉ có một mục ngắn C6 VI (PDF 188), phần RS ở C6 II cũng là latch.
- **Giản đồ thời gian, xung clock**: nằm rải rác trong C6–C7.
- **HDL** (Verilog/VHDL): không có trong giáo trình; chỉ thêm nếu dự án mở rộng.
- **Bài tập cuối chương** (mục "Bài tập" của mỗi chương) chưa được dùng; có thể là nguồn cho ngân hàng câu hỏi (`js/utils/question-bank.js`), diễn đạt lại.
