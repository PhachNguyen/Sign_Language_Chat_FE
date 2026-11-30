# Signa — Sign Language Chat UI

Bản xem trước giao diện Vue cho ứng dụng trò chuyện bằng ngôn ngữ ký hiệu. Thiết kế dựa trên `UI_FLOW.md`, `UI_COMPONENTS.md` và `DESIGN_SYSTEM.md` do người dùng cung cấp.

## Chạy cục bộ

```sh
npm install
npm run dev
```

Trên PowerShell có chính sách chặn `npm.ps1`, dùng `npm.cmd run dev`.

## Phạm vi hiện tại

- Giao diện co giãn theo màn hình cho hội thoại cá nhân và nhóm, danh bạ, cuộc gọi, cài đặt và xác thực. Có tìm kiếm tiếng Việt không dấu, lọc hội thoại chưa đọc và chọn chế độ sáng, tối hoặc theo thiết bị.
- Có thể soạn và gửi tin nhắn mẫu trong phiên đang mở. Tin nhắn và bản nháp chỉ có trong bộ nhớ của trang.
- Màn hình trước cuộc gọi cho phép thử camera và micro trên localhost hoặc HTTPS. Thiết bị chỉ mở khi người dùng cấp quyền và được tắt khi rời màn hình.
- Trang thực hành hỗ trợ chọn kết quả nhận diện mẫu, sửa nội dung rồi xem phụ đề. Phòng gọi mẫu có phụ đề thủ công ở vùng riêng bên dưới video.
- Trang hướng dẫn giải thích cách đặt khung hình, kiểm tra thiết bị và duyệt phụ đề.
- Kết nối cuộc gọi, đồng bộ tin nhắn, nhận diện trực tiếp và xác thực còn cần backend và mô hình AI.

Chạy `npm run build` để kiểm tra bản production.
