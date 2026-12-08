# INDEX dàn ý các bài còn thiếu (C5–C14)

Tạo bởi điều phối viên. Gồm **76 bài đề xuất**, order toàn cục **30 → 105**, xếp theo thứ tự giáo trình. Bài cuối hiện có là order 29. File bài sẽ đặt tên `NN-id.js` với NN là order.

**Cách đọc**
- *Nhóm dàn ý*: file chứa dàn ý chi tiết (ví dụ đã tính sẵn, quiz, bài tập, thuật ngữ) trong `docs/outlines/`.
- *Ưu tiên*: **bắt buộc** (nằm trong giáo trình, cần cho lộ trình); **nên có** (bổ sung ngoài giáo trình, có thể gộp hoặc bỏ); **tùy chọn (điện tử)** (C10–C11, thiên về điện tử).
- *Phụ thuộc* liệt kê order của các bài đứng trước dùng trực tiếp. Danh sách đầy đủ, kể cả bài 01–29, nằm ở mục "Kiến thức cần có" của từng bài trong dàn ý; nếu hai nơi lệch nhau thì dàn ý là nguồn đúng.
- Mã tạm trong dàn ý (ví dụ C6-L3) vẫn dùng để tham chiếu chéo giữa các dàn ý; đổi sang order bằng bảng dưới đây khi implement.

## Bảng bài

| Order | Mã tạm | id | File | Tiêu đề | Nhóm dàn ý | Ưu tiên | Phụ thuộc (order) |
|---|---|---|---|---|---|---|---|
| 30 | C5-L1 | `binary-addition` | `30-binary-addition.js` | Cộng hai số nhị phân không dấu | C5.md | bắt buộc | bài 01-29 |
| 31 | C5-L2 | `half-adder` | `31-half-adder.js` | Mạch cộng bán phần | C5.md | bắt buộc | 30 |
| 32 | C5-L3 | `full-adder` | `32-full-adder.js` | Mạch cộng toàn phần | C5.md | bắt buộc | 31 |
| 33 | C5-L4 | `ripple-carry-adder` | `33-ripple-carry-adder.js` | Mạch cộng nhiều bit nối tiếp số nhớ | C5.md | bắt buộc | 32 |
| 34 | C5-L5 | `signed-numbers` | `34-signed-numbers.js` | Số có dấu: dấu-độ lớn, bù 1, bù 2 | C5.md | bắt buộc | 30 |
| 35 | C5-L6 | `twos-complement-overflow` | `35-twos-complement-overflow.js` | Cộng số bù 2 và tràn số | C5.md | bắt buộc | 33, 34 |
| 36 | C5-L7 | `binary-subtraction` | `36-binary-subtraction.js` | Trừ nhị phân và mạch trừ toàn phần | C5.md | bắt buộc | 31, 32, 34 |
| 37 | C5-L8 | `adder-subtractor` | `37-adder-subtractor.js` | Mạch cộng/trừ dùng bù 2 | C5.md | nên có (bổ sung ngoài giáo trình) | 33, 35, 36 |
| 38 | C5-L9 | `binary-multiplier` | `38-binary-multiplier.js` | Nhân nhị phân và mạch nhân | C5.md | bắt buộc | 32, 33 |
| 39 | C5-L10 | `binary-division` | `39-binary-division.js` | Chia nhị phân | C5.md | nên có (bổ sung ngoài giáo trình) | 36, 38 |
| 40 | C5-L11 | `binary-bcd-conversion` | `40-binary-bcd-conversion.js` | Chuyển nhị phân ↔ BCD | C5.md | bắt buộc | 38, 39 |
| 41 | C5-L12 | `hex-arithmetic` | `41-hex-arithmetic.js` | Cộng và trừ số hex | C5.md | bắt buộc | 30, 36 |
| 42 | C5-L13 | `bcd-adder` | `42-bcd-adder.js` | Cộng BCD và mạch cộng BCD | C5.md | bắt buộc | 33, 40 |
| 43 | C5-L14 | `bcd-subtraction` | `43-bcd-subtraction.js` | Trừ hai số BCD | C5.md | bắt buộc | 36, 42 |
| 44 | C6-L1 | `sr-latch-nand` | `44-sr-latch-nand.js` | Mạch tuần tự và flip-flop R'S' dùng NAND | C6.md | bắt buộc | bài 01-29 |
| 45 | C6-L2 | `gated-sr-latch` | `45-gated-sr-latch.js` | Flip-flop RS có ngõ cho phép E | C6.md | bắt buộc | 44 |
| 46 | C6-L3 | `clock-edge-trigger` | `46-clock-edge-trigger.js` | Xung clock, kích cạnh, mạch làm hẹp xung | C6.md | bắt buộc | 45 |
| 47 | C6-L4 | `jk-flip-flop` | `47-jk-flip-flop.js` | Flip-flop JK | C6.md | bắt buộc | 46 |
| 48 | C6-L5 | `async-preset-clear` | `48-async-preset-clear.js` | Ngõ vào không đồng bộ PRE/CLR | C6.md | bắt buộc | 47 |
| 49 | C6-L6 | `characteristic-equation` | `49-characteristic-equation.js` | Phương trình đặc tính và bảng kích thích | C6.md | bắt buộc | 47 |
| 50 | C6-L7 | `t-flip-flop` | `50-t-flip-flop.js` | Flip-flop T và chia đôi tần số | C6.md | bắt buộc | 49 |
| 51 | C6-L8 | `d-flip-flop-latch` | `51-d-flip-flop-latch.js` | Flip-flop D và mạch chốt D | C6.md | bắt buộc | 48, 49 |
| 52 | C7-L1 | `ripple-up-counter` | `52-ripple-up-counter.js` | Mạch đếm không đồng bộ đếm lên | C7-C8.md | bắt buộc | 50, 51 |
| 53 | C7-L2 | `ripple-down-counter` | `53-ripple-down-counter.js` | Đếm xuống không đồng bộ, quy tắc nối tầng | C7-C8.md | bắt buộc | 52 |
| 54 | C7-L3 | `async-mod-counter` | `54-async-mod-counter.js` | Mạch đếm không đồng bộ mod M | C7-C8.md | bắt buộc | 48, 53 |
| 55 | C7-L4 | `power-on-reset` | `55-power-on-reset.js` | Mạch tự động reset khi cấp điện | C7-C8.md | bắt buộc | 54 |
| 56 | C7-L5 | `sync-up-counter` | `56-sync-up-counter.js` | Thời gian trễ và mạch đếm đồng bộ đếm lên | C7-C8.md | bắt buộc | 53, 54 |
| 57 | C7-L6 | `sync-down-updown-counter` | `57-sync-down-updown-counter.js` | Đếm đồng bộ xuống và lên/xuống | C7-C8.md | bắt buộc | 56 |
| 58 | C7-L7 | `presettable-counter` | `58-presettable-counter.js` | Mạch đếm đặt trước số đếm | C7-C8.md | bắt buộc | 56, 57 |
| 59 | C7-L8 | `counter-ics` | `59-counter-ics.js` | IC đếm và ghép tầng đếm thập phân | C7-C8.md | bắt buộc | 54, 58 |
| 60 | C8-L1 | `counter-design-t-up` | `60-counter-design-t-up.js` | Thiết kế mạch đếm đồng bộ dùng FF T: đếm lên | C7-C8.md | bắt buộc | 49, 50, 56 |
| 61 | C8-L2 | `counter-design-t-down` | `61-counter-design-t-down.js` | Thiết kế mạch đếm xuống dùng FF T | C7-C8.md | bắt buộc | 60 |
| 62 | C8-L3 | `mod-counter-design` | `62-mod-counter-design.js` | Thiết kế mạch đếm mod M, trạng thái không dùng | C7-C8.md | bắt buộc | 61 |
| 63 | C8-L4 | `counter-design-d` | `63-counter-design-d.js` | Thiết kế mạch đếm dùng FF D | C7-C8.md | bắt buộc | 49, 51, 62 |
| 64 | C8-L5 | `counter-design-jk` | `64-counter-design-jk.js` | Thiết kế mạch đếm dùng FF JK | C7-C8.md | nên có (bổ sung ngoài giáo trình) | 47, 49, 62 |
| 65 | C8-L6 | `custom-sequence-counter` | `65-custom-sequence-counter.js` | Mạch đếm theo trình tự tùy ý, sơ đồ trạng thái | C7-C8.md | nên có (bổ sung ngoài giáo trình) | 63, 64 |
| 66 | C9-L1 | `register-basics` | `66-register-basics.js` | Thanh ghi và thanh ghi dịch | C9.md | bắt buộc | 46, 51 |
| 67 | C9-L2 | `siso-shift-register` | `67-siso-shift-register.js` | Thanh ghi dịch SISO | C9.md | bắt buộc | 48, 66 |
| 68 | C9-L3 | `sipo-shift-register` | `68-sipo-shift-register.js` | Thanh ghi dịch SIPO | C9.md | bắt buộc | 54, 67 |
| 69 | C9-L4 | `parallel-load-registers` | `69-parallel-load-registers.js` | Nạp song song: PIPO và PISO | C9.md | bắt buộc | 48, 67 |
| 70 | C9-L5 | `bidirectional-shift-register` | `70-bidirectional-shift-register.js` | Thanh ghi dịch hai chiều và phép xoay | C9.md | bắt buộc | 69 |
| 71 | C9-L6 | `ring-counter` | `71-ring-counter.js` | Mạch đếm vòng | C9.md | bắt buộc | 48, 54, 55, 68 |
| 72 | C9-L7 | `johnson-counter` | `72-johnson-counter.js` | Mạch đếm Johnson | C9.md | bắt buộc | 62, 71 |
| 73 | C9-L8 | `shift-register-ics` | `73-shift-register-ics.js` | Vi mạch 74LS164 và 74LS194 | C9.md | bắt buộc | 48, 59, 70 |
| 74 | C10-L1 | `logic-families-noise-margin` | `74-logic-families-noise-margin.js` | Mức điện áp logic và lề nhiễu TTL/CMOS | C10-C11.md | tùy chọn (điện tử) | bài 01-29 |
| 75 | C10-L2 | `power-delay-fanout` | `75-power-delay-fanout.js` | Công suất, trễ truyền và fan-out | C10-C11.md | tùy chọn (điện tử) | 74 |
| 76 | C10-L3 | `cmos-gates-open-drain-tristate` | `76-cmos-gates-open-drain-tristate.js` | Cổng CMOS, ngõ ra để hở và ba trạng thái | C10-C11.md | tùy chọn (điện tử) | 75 |
| 77 | C11-L1 | `logic-gate-oscillators` | `77-logic-gate-oscillators.js` | Dao động dùng cổng logic, Schmitt trigger | C10-C11.md | tùy chọn (điện tử) | 44, 74 |
| 78 | C11-L2 | `ic555-astable` | `78-ic555-astable.js` | Vi mạch 555 và mạch dao động | C10-C11.md | tùy chọn (điện tử) | 44, 45, 77 |
| 79 | C11-L3 | `monostable-one-shot` | `79-monostable-one-shot.js` | Mạch đơn ổn: cổng logic và 555 | C10-C11.md | tùy chọn (điện tử) | 78 |
| 80 | C12-L1 | `memory-cells-capacity` | `80-memory-cells-capacity.js` | Tế bào nhớ, ô nhớ và dung lượng | C12.md | bắt buộc | bài 01-29, 66 |
| 81 | C12-L2 | `memory-read-write` | `81-memory-read-write.js` | Đọc/ghi bộ nhớ; RAM và ROM | C12.md | bắt buộc | 80 |
| 82 | C12-L3 | `sram-cell` | `82-sram-cell.js` | Họ RAM và tế bào nhớ SRAM | C12.md | bắt buộc | 44, 81 |
| 83 | C12-L4 | `async-sram` | `83-async-sram.js` | SRAM không đồng bộ và bus ba trạng thái | C12.md | bắt buộc | 82 |
| 84 | C12-L5 | `memory-timing` | `84-memory-timing.js` | Chu kỳ đọc/ghi, giản đồ thời gian SRAM | C12.md | bắt buộc | 46, 83 |
| 85 | C12-L6 | `sync-sram-cache` | `85-sync-sram-cache.js` | SRAM đồng bộ, burst và cache | C12.md | nên có (bổ sung ngoài giáo trình) | 46, 51, 56, 66, 84 |
| 86 | C12-L7 | `dram-cell-refresh` | `86-dram-cell-refresh.js` | Tế bào DRAM và làm tươi | C12.md | bắt buộc | 82 |
| 87 | C12-L8 | `dram-addressing` | `87-dram-addressing.js` | Đa hợp địa chỉ RAS/CAS và các loại DRAM | C12.md | bắt buộc | 85 |
| 88 | C12-L9 | `rom-basics` | `88-rom-basics.js` | ROM: dữ liệu cố định, ROM như bảng tra | C12.md | bắt buộc | 81 |
| 89 | C12-L10 | `rom-logic-design` | `89-rom-logic-design.js` | Thiết kế mạch tổ hợp bằng ROM | C12.md | nên có (bổ sung ngoài giáo trình) | 32, 87 |
| 90 | C12-L11 | `rom-internal-access` | `90-rom-internal-access.js` | Tổ chức bên trong ROM, thời gian truy xuất | C12.md | bắt buộc | 87 |
| 91 | C12-L12 | `prom-eprom-eeprom` | `91-prom-eprom-eeprom.js` | ROM lập trình được: PROM, EPROM, EEPROM | C12.md | bắt buộc | 89 |
| 92 | C12-L13 | `flash-memory` | `92-flash-memory.js` | Bộ nhớ Flash, so sánh các loại bộ nhớ | C12.md | bắt buộc | 90 |
| 93 | C12-L14 | `memory-word-expansion` | `93-memory-word-expansion.js` | Mở rộng độ rộng từ dữ liệu | C12.md | bắt buộc | 82 |
| 94 | C12-L15 | `memory-depth-expansion` | `94-memory-depth-expansion.js` | Mở rộng dung lượng và giải mã địa chỉ | C12.md | bắt buộc | 92 |
| 95 | C13-L1 | `dac-basics` | `95-dac-basics.js` | DAC: trọng số bit, bước nhảy, toàn thang | C13-C14.md | bắt buộc | bài 01-02 |
| 96 | C13-L2 | `dac-binary-weighted` | `96-dac-binary-weighted.js` | DAC điện trở trọng số nhị phân | C13-C14.md | bắt buộc | 95 |
| 97 | C13-L3 | `dac-r2r-ladder` | `97-dac-r2r-ladder.js` | DAC thang điện trở R/2R | C13-C14.md | bắt buộc | 96 |
| 98 | C13-L4 | `dac-mc1408-sawtooth` | `98-dac-mc1408-sawtooth.js` | Vi mạch DAC MC1408, sóng răng cưa | C13-C14.md | bắt buộc | 52 hoặc 56, 97 |
| 99 | C13-L5 | `dac-bipolar` | `99-dac-bipolar.js` | DAC điện áp lưỡng cực | C13-C14.md | bắt buộc | 34, 97 |
| 100 | C13-L6 | `dac-specs` | `100-dac-specs.js` | Thông số và sai số của DAC | C13-C14.md | bắt buộc | 97 |
| 101 | C14-L1 | `adc-sampling-quantization` | `101-adc-sampling-quantization.js` | ADC: lấy mẫu, lượng tử hóa, mã hóa | C13-C14.md | bắt buộc | 95, bài 01-02 |
| 102 | C14-L2 | `adc-ramp` | `102-adc-ramp.js` | ADC bậc thang (dùng bộ đếm) | C13-C14.md | bắt buộc | 52 hoặc 56, 97, 101 |
| 103 | C14-L3 | `adc-successive-approximation` | `103-adc-successive-approximation.js` | ADC xấp xỉ liên tiếp (SAR) | C13-C14.md | bắt buộc | 97, 101 (tùy chọn 66) |
| 104 | C14-L4 | `adc-dual-slope` | `104-adc-dual-slope.js` | ADC hai độ dốc | C13-C14.md | bắt buộc | 52 hoặc 56, 101 |
| 105 | C14-L5 | `adc-flash` | `105-adc-flash.js` | ADC Flash, so sánh các loại ADC | C13-C14.md | bắt buộc | 101, 103 |

## Helper dùng chung cần viết trước

Đặc tả chi tiết nằm ở dàn ý của nhóm "chủ sở hữu". Chỉ được mở rộng tương thích, không đổi chữ ký hàm đã đặc tả.

| Thứ tự viết | File | Chủ sở hữu đặc tả | Dùng ở | Ghi chú |
|---|---|---|---|---|
| 1 | `js/utils/lesson-ui.js` (thêm `exercise()`, `ov()`) | mọi nhóm đã bỏ bản chép riêng | tất cả bài mới | Hiện `exercise()` và `ov()` bị chép vào từng bài; chuyển về một chỗ trước khi viết bài mới. Kiểm tra bài hiện có để không phá vỡ. |
| 2 | `js/utils/arith.js`, `arith-ui.js`, `adders.js` | C5.md | order 30–43 (và 80+ khi dùng mạch cộng) | Vẽ HA/FA chỉ cần cổng 2 ngõ vào (`drawGate` hiện chỉ hỗ trợ 2 ngõ). |
| 3 | `js/utils/flipflop.js` | **C6.md (mục helper)** | order 44–51, 52–73 | Logic (`ffNext`, `stepFF`, `applyAsync`, …) và vẽ (`drawFFSymbol`, `ffSymbol`, …). C7–C9 import từ đây. |
| 3 | `js/utils/waveform.js` | **C6.md (mục helper)** | order 44+, 52–73, 74–105 | `timingDiagram({signals, steps, mode, edge, highlightStep, labels})`. Cần thêm phần mở rộng: thời gian liên tục (C12-L5, L11), `drawAnalogTrace`/`drawDigitalTrace` (C10–C11, C13–C14), tùy chọn `glitches` (C7-C8) và `step` cho đồ thị bậc thang (C14). Bỏ hẳn tên `timing.js`. |
| 4 | `js/utils/counter-sim.js` | C7-C8.md | order 52–65, 71–72 | Dùng `ffNext` của flipflop.js. |
| 4 | `js/utils/seven-seg.js` (tách từ bài 24) | C7-C8.md | order 59, 80+ (C12-L10) | Việc tách phải sửa bài 24; hỏi người dùng trước. |
| 5 | `js/utils/shift-register.js` | C9.md | order 66–73 | Lõi `nextState`/`simulate` không DOM + widget. |
| 6 | `js/utils/units.js` (`formatSI`, `parseSI`, …) | C10-C11.md | order 74–79, 95–105 | Dấu thập phân là phẩy. `digits` là số chữ số có nghĩa. |
| 6 | `js/utils/analog-svg.js` | C13-C14.md | order 74–79, 95–105 | C10–C11 cần thêm `drawMosSwitch`, `drawDiode`; kiểm tra A7 đã thêm vào đặc tả chưa. |
| 7 | `js/utils/rc-timing.js`, `logic-families.js` | C10-C11.md | order 74–79 | Chỉ cần nếu làm nhóm tùy chọn. |
| 8 | `js/utils/memory.js` | C12.md | order 80–94 | Máy tính dung lượng, lưới ROM, bộ đệm ba trạng thái, bản đồ bộ nhớ. |
| 9 | `js/utils/dac-adc.js` | C13-C14.md | order 95–105 | Tính toán DAC/ADC và đồ thị điện áp theo mã. |

## Quy ước thống nhất toàn dự án

- Trạng thái kế viết Qₙ₊₁ (không dùng Q⁺); Q₀, Q₁… là số thứ tự flip-flop hoặc bit, bắt đầu từ 0.
- Phủ định dùng gạch trên qua `ov()`; không dùng dấu `'` (chỉ giữ tên riêng "flip-flop R'S'").
- Clock ký hiệu CK. Dấu thập phân trong bài là dấu phẩy.
- Tên bảng: **bảng chức năng** (một flip-flop), **bảng đặc tính** (Qₙ, ngõ vào → Qₙ₊₁), **bảng kích thích** (flip-flop và mạch ở C8), **bảng trạng thái** (mạch đếm, thanh ghi, FSM), **bảng chân trị** (mạch tổ hợp).

## Ghi chú cho bước implement

- Thứ tự order đã đảm bảo C5 trước C6/C7, flip-flop trước counter, counter trước register, C12 sau C5–C9, DAC/ADC sau counter. Bài tùy chọn (74–79) có thể bỏ mà không ảnh hưởng chuỗi còn lại, trừ C12-L7/L9/L12/L13 chỉ *dẫn tùy chọn* sang 76 (C10-L3).
- Số bài nhiều nhất: C12 (15 bài) và C5 (14 bài).
