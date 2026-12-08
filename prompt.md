Mục tiêu: IMPLEMENT các bài học đã có dàn ý trong docs/outlines/ cho app Digital Systems. Bạn là điều phối viên: spawn các agent Sonnet (tool Agent, model "sonnet", subagent_type "general-purpose") để viết code; mỗi agent viết đúng MỘT file bài. Bạn tự làm bước gộp cuối.

## Phạm vi lần này

Chỉ làm các bài thuộc: <ví dụ: chương C6 (các bài order 44-51 trong docs/outlines/INDEX.md)>. Không làm các bài khác. Làm cả bài đánh dấu "nên có" và "tùy chọn" trong phạm vi này, không bỏ bài nào.
Được phép tách js/utils/seven-seg.js từ bài 24 nếu phạm vi này cần, với điều kiện bài 24 hiển thị y hệt như trước.

## Đọc trước

1. CLAUDE.md (nguyên tắc sư phạm, cấu trúc 8 phần, chuẩn ví dụ/bài tập, giao diện).
2. Skill write-lessons: .claude/skills/write-lessons/SKILL.md (quy ước file bài).
3. docs/outlines/INDEX.md (order, id, tên file, phụ thuộc, helper dùng chung, quy ước toàn dự án) và các file dàn ý liên quan trong docs/outlines/.
4. Bài mẫu để bắt chước giọng văn, cấu trúc code, độ khó: js/lessons/25-multiplexer.js và js/lessons/28-comparator.js; helper: js/utils/lesson-ui.js, dom.js, colors.js, quiz.js.

## Quy ước toàn dự án (áp dụng cho mọi agent, đưa nguyên khối này vào prompt của từng agent)

- Trạng thái kế viết Qₙ₊₁ (không dùng Q⁺). Phủ định dùng gạch trên qua ov(), không dùng dấu '. Clock ký hiệu CK. Bit đánh số từ 0. Số nhị phân dùng dấu chấm (10.11₂), số thập phân dùng dấu phẩy (2,75).
- Tên bảng: bảng chức năng (một flip-flop), bảng đặc tính (ngõ vào, Qₙ → Qₙ₊₁), bảng kích thích, bảng trạng thái (mạch đếm, thanh ghi, FSM), bảng chân trị (mạch tổ hợp).
- Giản đồ thời gian dùng js/utils/waveform.js, mô phỏng flip-flop dùng js/utils/flipflop.js (đặc tả chuẩn ở mục helper của docs/outlines/C6.md). Không tạo helper trùng chức năng.
- exercise() và ov() hiện bị chép riêng trong từng bài (js/utils/lesson-ui.js chưa có chúng). Ở Bước 1, thêm chúng vào lesson-ui.js, giữ nguyên hành vi của các bài cũ. Sau đó mọi bài mới import từ đó. Đây là trường hợp duy nhất được sửa file có sẵn trong js/utils/ (ngoài việc tách seven-seg.js ở trên).
- Mỗi agent đọc dàn ý của các bài đứng trước trong cùng chương (và code của chúng nếu đã được gộp ở đợt trước) để dùng đúng thuật ngữ, ký hiệu và không giải thích lặp.
- Không đọc PDF giáo trình trừ khi dàn ý ghi một điểm chưa chắc cần xác nhận. Dàn ý là nguồn dữ liệu chính.
- Với các điểm dàn ý ghi "chưa chắc" (hình mờ, lỗi giáo trình, dấu của MC1408, bù 1/bù 2...), giữ cách xử lý thận trọng mà dàn ý đã chọn, không tự suy diễn thêm.

## Quy trình

Bước 1. Helper dùng chung (nếu INDEX.md liệt kê cho phạm vi này, kể cả việc thêm exercise()/ov() vào lesson-ui.js): spawn một agent Sonnet viết/sửa các file trong js/utils/ theo mô tả trong dàn ý. Chỉ viết helper cần cho phạm vi này, không viết trước helper của chương khác. Tách logic tính toán (không DOM) khỏi phần vẽ, và tự test logic bằng node trước khi báo xong. Đợi xong rồi mới sang bước 2. Kiểm tra file helper nạp được (không lỗi cú pháp) và có export đúng như dàn ý ghi.

Bước 2. Viết bài, SONG SONG: một agent Sonnet cho mỗi bài, gửi tất cả trong một message. Nếu quá 6 bài, chia thành các đợt tối đa 6 agent, xong đợt này mới đến đợt sau. Mỗi agent:

- Chỉ tạo/sửa đúng file js/lessons/NN-slug.js của mình. TUYỆT ĐỐI không sửa js/lessons.js, js/pages/dictionary.js, js/utils/\* , hay file của bài khác. Nếu cần helper chưa có, báo lại thay vì tự tạo.
- Đọc đúng mục dàn ý của bài mình, đúng các bài mẫu, và các bài trước đó mà nó phụ thuộc.
- Viết từng phần một (mục tiêu, trực giác, khái niệm, ví dụ, minh họa, quiz, bài tập, tóm tắt), mỗi phần xong kiểm tra nối mạch với phần trước, theo mục "Incremental Writing" trong CLAUDE.md. Không viết cả file trong một lần sửa.
- Tuân theo dàn ý: cùng thứ tự section, cùng số liệu của ví dụ đã tính sẵn, cùng đáp án quiz. KHÔNG tự đổi giá trị đã tính sẵn. Nếu tự tính lại thấy dàn ý sai, giữ nguyên dàn ý trong code nhưng ghi rõ vấn đề trong báo cáo cuối để điều phối viên xử lý.

## Chất lượng nội dung (quan trọng nhất, đưa nguyên phần này vào prompt của từng agent)

Người đọc là sinh viên học Kỹ thuật số lần đầu. Đây là bài GIẢNG, không phải bản tóm tắt hay bản chép lại giáo trình.

- Không chép câu chữ, ví dụ, số liệu, hay hình của giáo trình. Giáo trình chỉ là nguồn để biết cái gì đúng và cần dạy. Viết lại bằng lời của bạn, dùng ví dụ và số liệu riêng (trừ các ví dụ đã chốt trong dàn ý).
- Mở bài bằng một tình huống hoặc câu hỏi trực giác (đời thường, hoặc "máy tính làm điều này thế nào?") trước khi đưa định nghĩa. Có thể dùng phép ví von đơn giản, nhưng nói rõ chỗ ví von khác với thực tế.
- Mỗi thuật ngữ và ký hiệu được định nghĩa ngay lần đầu xuất hiện, bằng câu ngắn. Không dùng khái niệm chưa dạy ở các bài trước.
- Ví dụ từng bước: nêu đầu vào, từng bước xử lý, kết quả, và VÌ SAO mỗi bước hợp lệ. Không nhảy bước. Sau ví dụ có một biến thể nhỏ cho học viên tự thử, có đáp án để mở ra sau khi dự đoán.
- Giải thích "tại sao", không chỉ "làm thế nào". Ví dụ: không chỉ đưa công thức bù 2, mà giải thích vì sao bù 2 làm phép trừ biến thành phép cộng.
- Câu ngắn, rõ, tiếng Việt tự nhiên. Chia thành các khối nhỏ, mỗi khối có ý chính; cuối mỗi phần lớn có một dòng tóm ý.
- Nêu rõ lỗi thường gặp (hộp cảnh báo) và cách tránh.
- Minh họa tương tác phải giúp HIỂU, không chỉ để trang trí: cho học viên bật/tắt bit, đổi đầu vào, thấy tín hiệu lan qua mạch, thấy kết quả thay đổi theo. Ưu tiên cho học viên dự đoán trước rồi mới hiện kết quả. Khi giải thích mạch, mô tả dòng tín hiệu đi qua từng phần.
- Quiz 3-5 câu có phản hồi đúng/sai kèm giải thích; bài tập sắp từ dễ đến khó, có gợi ý theo bậc cho câu khó, có ít nhất một câu "giải thích bằng lời".
- Tóm tắt 3-5 ý chính và nối sang bài kế tiếp.

## Quy ước kỹ thuật

- Vanilla ES modules, không framework, không build. Export default { id, order, title, subtitle, objective, render } như bài mẫu. Dùng el(), section(), summary(), quizSection(), p(), splitView(), resetSectionCounter(); màu lấy từ COLORS.
- Bảng rộng có overflowX: "auto"; giao diện phải dùng tốt trên điện thoại. Không hard-code tổng số bài.
- Toàn bộ chữ hiển thị bằng tiếng Việt, mã hóa UTF-8, không lỗi dấu. Ký hiệu toán dùng ký tự Unicode hoặc sub/sup HTML như bài mẫu.
- Mỗi agent tự kiểm tra trước khi báo xong: (a) file không lỗi cú pháp (ví dụ copy sang file .mjs tạm ngoài repo rồi chạy `node --check`, hoặc cách tương đương); (b) mọi import đều trỏ tới export có thật; (c) đối chiếu từng section với dàn ý; (d) tự đọc lại như một người mới học xem có chỗ nào nhảy bước hoặc dùng thuật ngữ chưa giải thích; (e) tìm chuỗi lỗi mã hóa.
- Báo cáo cuối của agent (ngắn): file đã tạo, các section đã làm, điểm lệch so với dàn ý, vấn đề nghi ngờ trong dàn ý, thuật ngữ mới thực tế đã dùng.

## Bước 3. Gộp (một mình bạn làm, sau khi mọi agent viết xong)

- js/lessons.js: thêm import và đưa các bài mới vào mảng đúng thứ tự order.
- js/pages/dictionary.js: thêm thuật ngữ mới (lấy từ dàn ý và báo cáo agent) dưới comment "// Chương ...", không trùng thuật ngữ có sẵn.
- docs/curriculum-map.md: điền số bài vào cột "Bài" cho các mục đã phủ.
- Kiểm tra: mọi order liên tục và khớp vị trí trong mảng; không import thiếu; chạy .claude/skills/write-lessons/ui_check.sh cho từng bài mới; thử mở app bằng static server cục bộ (xem skill run) nếu khả thi và xác nhận các bài mới render, quiz chạy, widget phản hồi, không có lỗi console.

## Bước 4. Rà soát (spawn một agent Opus, model "opus", chỉ đọc, không sửa)

Giao cho nó các file bài mới + dàn ý tương ứng. Yêu cầu: (a) kiểm tra độ đúng kỹ thuật (bảng chân trị, phép tính, biểu thức, giản đồ thời gian, đáp án quiz so với giải thích), tự tính lại bằng script thay vì tin giá trị cho sẵn; (b) kiểm tra từng bài có đủ 8 phần theo CLAUDE.md và có dễ hiểu với người mới không (chỗ nhảy bước, thuật ngữ chưa định nghĩa, giải thích chỉ có "làm thế nào" mà thiếu "tại sao"); (c) tìm đoạn nào có dấu hiệu chép sát câu chữ giáo trình; (d) thuật ngữ, ký hiệu có nhất quán với các bài trước và với phần "Quy ước toàn dự án" ở trên; (e) lỗi mã hóa, lỗi giao diện di động dễ thấy từ code. Chỉ báo lỗi chắc chắn, kèm file, vị trí, cách sửa.
Sau đó chuyển từng lỗi cho agent Sonnet sửa đúng file đó (spawn mới kèm nội dung lỗi), rồi kiểm tra lại chỉ những chỗ đã sửa.

## Ràng buộc

- Không commit, không push. Không đưa file PDF vào git.
- Không thay đổi dàn ý trong docs/outlines/ trừ khi tôi đồng ý. Nếu phát hiện dàn ý sai, báo tôi.
- Không sửa bài 01-29 hay bài của chương khác, trừ các trường hợp đã cho phép ở trên (lesson-ui.js, seven-seg.js, js/lessons.js, dictionary.js, curriculum-map.md). Nếu buộc phải sửa gì khác, dừng và báo tôi.
- Nếu một agent thất bại hoặc báo thiếu thông tin, báo rõ bài nào, đừng tự bịa nội dung kỹ thuật.

## Báo cáo cuối cho tôi

- Danh sách bài đã viết (order, id, file), bài nào chưa xong và lý do.
- Kết quả kiểm tra (cú pháp, chạy thử trên app, rà soát Opus) và các lỗi còn tồn đọng.
- Các điểm lệch dàn ý hoặc nghi ngờ dàn ý sai cần tôi quyết định.
- Dừng ở đây để tôi xem lại; tôi sẽ tự quyết định commit.
