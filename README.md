# Hung Countdown Studio v1.2.1

Ứng dụng Windows x64 trình chiếu offline, dùng giờ thực của máy tính. Mặc định kết thúc lúc 00:00:00 ngày 01/01/2027 theo múi giờ Windows. 15 giây cuối hiển thị số lớn 15 → 1, đến đích tự phát video địa phương. Không có khoảng chờ hiển thị số 0.

## Tải phần mềm
Actions → Build Windows → chọn lần build thành công (màu xanh) → Artifacts → Hung-Countdown-Studio-Windows-x64. Giải nén ZIP, chạy EXE portable. Bản chưa ký số; Windows có thể hiển thị SmartScreen. Chỉ chạy bản tải từ repository này.

## Golden Celebration – v1.2.1
Nền ivory/champagne sáng, chữ số đậm và tối hơn để tăng khả năng đọc trên LED. Ánh kim và pháo hoa nhẹ ở góc; Preview và Output dùng cùng một stylesheet. Ảnh nền tùy chỉnh có lớp sáng ở vùng trung tâm để giữ độ tương phản. Không thay đổi bộ đếm, logic phát video, âm thanh hoặc Program capture.

## Luxury Edition
Cùng một giao diện trình chiếu cho khung xem trước và màn hình LED. Số lớn 15 → 1 với vòng chia vạch, chuyển số mềm và tiếng chime mỗi giây; ba giây cuối nâng cao độ. Âm thanh được tổng hợp offline bằng Web Audio, có bật/tắt và âm lượng độc lập với video. Chỉ cửa sổ trình chiếu phát tiếng đếm khi màn hình ngoài mở; nếu chưa mở, khung xem trước phát tiếng. Khi dừng, hết giờ hoặc phát video thủ công, tiếng đếm dừng. Mặc định bật, âm lượng 75%. Hãy chạy thử âm thanh trên thiết bị thực tế.

## Preview / Program
Preview chạy thử độc lập, kể cả khi Program đang chiếu; không đổi trạng thái Program. Program là ảnh chụp từ cửa sổ trình chiếu thực tế, khoảng 4 fps, không phải tín hiệu HDMI vật lý và có thể có độ trễ. Khi mở màn hình ngoài, Preview tự tắt tiếng để không phát âm thanh thử vào loa sự kiện. Để nghe thử âm thanh hãy đóng màn hình ngoài trước. Nút Chạy thử ra LED chạy trực tiếp trên Program. Cấu hình được khóa khi một phiên đang chạy để tránh sửa nhầm. F10 chỉ phát Program. Kiểm tra video thực tế trên LED trước khi sử dụng.

## Chạy thử trên laptop
Chọn video nếu muốn, bấm Chạy thử 20 giây ngay trong khung xem trước mà không cần mở màn hình ngoài. Không có video thì kết thúc bằng Happy New Year. Nếu đã chọn video, chờ Video sẵn sàng để kiểm tra cả hình ảnh và âm thanh. Phát video thử hoạt động tại khung xem trước; Phát video ngay dành riêng cho Program. Khi mở màn hình ngoài, khung xem trước được tắt tiếng để tránh phát âm thanh hai lần. Bắt đầu theo giờ thực vẫn cần màn hình trình chiếu và video đã sẵn sàng.

## Vận hành
1. Win + P → Extend, kết nối HDMI/LED. Cài Windows múi giờ UTC+07:00 (Bangkok, Hanoi, Jakarta), bật tự động đặt giờ và Sync now trước khi trình chiếu.
2. Chọn video MP4 H.264 + AAC lưu trên ổ cứng, chọn ảnh nền và logo nếu cần. Chọn màn hình phụ. Kiểm tra giờ đích, âm lượng và lưu cấu hình.
3. Mở màn hình trình chiếu, chờ thông báo Video sẵn sàng. Với một màn hình, Esc để thoát cửa sổ trình chiếu; dùng Alt+Tab nếu cần trở về điều khiển.
4. Chạy thử ra LED (5 giây đồng hồ + 15 giây số lớn), xem video và nghe âm thanh trên thiết bị thật. Dừng / đặt lại rồi chạy thử lại nếu cần.
5. Bấm Bắt đầu theo giờ thực. Đồng hồ lấy chênh lệch thời điểm tuyệt đối, không cộng/trừ từng tick. Đến 00:00 tự gọi video đã nạp. Không chỉnh giờ Windows khi đang chạy.
6. F10 hoặc Phát video ngay dùng khi cần kích hoạt dự phòng. Dừng / đặt lại hủy chương trình. Esc đóng màn hình trình chiếu.
7. Sau video, màn hình Happy New Year xuất hiện hoặc video lặp nếu chọn. Nếu lỗi video, màn hình chúc mừng là dự phòng.

Cửa sổ trình chiếu ngăn hệ thống tự ngủ trong lúc mở. Không có cập nhật tự động và không cần mạng khi chạy. Thời điểm phát phụ thuộc độ chính xác đồng hồ Windows, độ trễ giải mã và màn hình; kiểm tra thực tế trước sự kiện. Bản v1 chưa có nhạc nền riêng, playlist, video nền hay font tùy chỉnh.

## Phát triển
Node.js 24: npm install, npm test, npm start. Build Windows: npm run dist.
