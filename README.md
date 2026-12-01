# Signa — Sign Language Chat UI

Ứng dụng Vue để trò chuyện bằng ngôn ngữ ký hiệu, kết nối [SignHub Backend](https://github.com/khucxtriendev/signhub-be) và [Sign Language AI](https://github.com/PhachNguyen/Sign-Language-AI).

## Ảnh giao diện

### Hội thoại trên máy tính

![Danh sách hội thoại, nội dung tin nhắn và khung xem trước phụ đề ký hiệu](docs/screenshots/hoi-thoai.png)

### Thực hành ký hiệu

![Màn hình thực hành với khung camera, kết quả nhận diện mẫu và vùng xem trước phụ đề](docs/screenshots/thuc-hanh-ky-hieu.png)

### Kiểm tra thiết bị trước khi gọi

![Màn hình kiểm tra camera và micro trước khi vào phòng gọi](docs/screenshots/kiem-tra-thiet-bi.png)

### Phòng gọi video

![Phòng gọi mẫu với khung video, ô soạn phụ đề và phụ đề hiển thị dưới video](docs/screenshots/phong-goi.png)

### Hội thoại trên điện thoại

<img src="docs/screenshots/hoi-thoai-di-dong.png" width="320" alt="Danh sách hội thoại và thanh điều hướng Signa trên điện thoại">

## Chạy cục bộ

```sh
npm install
npm run dev
```

Trên PowerShell có chính sách chặn `npm.ps1`, dùng `npm.cmd run dev`.

Signa mở trang giới thiệu trước. Chọn **Dùng ứng dụng** để vào màn hình **Cuộc gọi** tại `#/ung-dung/cuoc-goi`. Từ đây, bạn có thể chọn một người để kiểm tra thiết bị và mở phòng gọi mẫu.

## Kết nối SignHub và AI

1. Trong repo SignHub Backend, cấu hình MySQL, MongoDB và JWT theo cấu hình của repo, sau đó chạy `node server.js`. Kiểm tra `http://localhost:50646/health`.
2. Trong repo Sign Language AI, cài môi trường Python và đặt `sign_language_lstm.h5` cùng `label_encoder.pickle` theo hướng dẫn của repo. Chạy `uv run python ai_server.py` để mở máy chủ AI ở cổng 5000.
3. Trong repo Signa, sao chép cấu hình mẫu rồi chạy lại Vite. Đổi địa chỉ dịch vụ trong `.env.local` nếu dùng máy chủ khác.

   ```powershell
   Copy-Item .env.example .env.local
   npm.cmd run dev
   ```

4. Chọn **Đăng nhập SignHub** để sử dụng bạn bè và tin nhắn thật. Để thử AI, vào **Thực hành ký hiệu** hoặc **Phòng gọi**, bật camera rồi chọn **Bật nhận diện AI**. Chọn kết quả để đưa vào bản nháp phụ đề, chỉnh sửa rồi thêm phụ đề.

`VITE_SIGNHUB_URL` và `VITE_SIGN_AI_URL` là địa chỉ gốc công khai của hai dịch vụ mà trình duyệt truy cập. Đặt cả hai qua HTTPS khi giao diện được phục vụ qua HTTPS. MediaPipe chạy tại trình duyệt. Máy chủ AI nhận 225 giá trị tọa độ cho mỗi khung hình khi người dùng bật nhận diện.

### Gọi video thử nghiệm

Đặt `VITE_SIGNHUB_DEV_CALLS=true` để thử gọi WebRTC giữa hai tài khoản có hội thoại chung. Mở hai phiên trình duyệt riêng, đăng nhập mỗi phiên một tài khoản rồi bắt đầu cuộc gọi từ màn hình kiểm tra thiết bị. Phụ đề đã duyệt được gửi qua kênh dữ liệu WebRTC giữa hai phiên Signa.

Chỉ bật tùy chọn trên hệ thống thử nghiệm riêng. Socket của SignHub hiện dựa vào ID do client gửi khi tham gia phòng, nên cần xác thực JWT ở Socket.IO và kiểm tra quyền thành viên ở backend trước khi triển khai công khai. Có thể cấu hình STUN/TURN bằng `VITE_SIGNHUB_ICE_SERVERS` dưới dạng mảng JSON theo chuẩn WebRTC. Nếu cần TURN, dùng thông tin truy cập ngắn hạn do hạ tầng cấp.

## Phạm vi hiện tại

- Giao diện co giãn theo màn hình cho hội thoại cá nhân và nhóm, danh bạ, cuộc gọi, cài đặt và xác thực. Có tìm kiếm tiếng Việt không dấu, lọc hội thoại chưa đọc và chọn chế độ sáng, tối hoặc theo thiết bị.
- Sau khi đăng nhập SignHub, có thể tải lịch sử, gửi tin nhắn văn bản, tìm người dùng và quản lý lời mời kết bạn. Tin nhắn đến được làm mới theo chu kỳ. Chế độ khách dùng dữ liệu mẫu trong phiên đang mở.
- Màn hình trước cuộc gọi cho phép thử camera và micro trên localhost hoặc HTTPS. Thiết bị chỉ mở khi người dùng cấp quyền và được tắt khi rời màn hình.
- Trang thực hành và phòng gọi hỗ trợ nhận diện trực tiếp từ camera, chọn kết quả rồi chỉnh sửa phụ đề. Trang thực hành cũng có dữ liệu mẫu để thử khi máy chủ AI chưa chạy.
- Trang hướng dẫn giải thích cách đặt khung hình, kiểm tra thiết bị và duyệt phụ đề.
- Trang giới thiệu cho doanh nghiệp có mô phỏng phụ đề, các tình huống sử dụng và phần chuẩn bị triển khai. Trang cách hoạt động mô tả từng bước từ khung hình camera đến khâu duyệt phụ đề.
- Lịch sử cuộc gọi và gửi tệp đính kèm chưa có trong giao diện tích hợp.

Chạy `npm run build` để kiểm tra bản production.
