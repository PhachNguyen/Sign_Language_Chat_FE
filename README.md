# Signa — Sign Language Chat UI

Bản xem trước giao diện Vue cho ứng dụng trò chuyện bằng ngôn ngữ ký hiệu. Thiết kế dựa trên `UI_FLOW.md`, `UI_COMPONENTS.md` và `DESIGN_SYSTEM.md` do người dùng cung cấp.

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

## Phạm vi hiện tại

- Giao diện co giãn theo màn hình cho hội thoại cá nhân và nhóm, danh bạ, cuộc gọi, cài đặt và xác thực. Có tìm kiếm tiếng Việt không dấu, lọc hội thoại chưa đọc và chọn chế độ sáng, tối hoặc theo thiết bị.
- Có thể soạn và gửi tin nhắn mẫu trong phiên đang mở. Tin nhắn và bản nháp chỉ có trong bộ nhớ của trang.
- Màn hình trước cuộc gọi cho phép thử camera và micro trên localhost hoặc HTTPS. Thiết bị chỉ mở khi người dùng cấp quyền và được tắt khi rời màn hình.
- Trang thực hành hỗ trợ chọn kết quả nhận diện mẫu, sửa nội dung rồi xem phụ đề. Phòng gọi mẫu có phụ đề thủ công ở vùng riêng bên dưới video.
- Trang hướng dẫn giải thích cách đặt khung hình, kiểm tra thiết bị và duyệt phụ đề.
- Trang giới thiệu cho doanh nghiệp có mô phỏng phụ đề, các tình huống sử dụng và phần chuẩn bị triển khai. Trang cách hoạt động mô tả từng bước từ khung hình camera đến khâu duyệt phụ đề.
- Kết nối cuộc gọi, đồng bộ tin nhắn, nhận diện trực tiếp và xác thực còn cần backend và mô hình AI.

Chạy `npm run build` để kiểm tra bản production.
