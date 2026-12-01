<script setup>
import Icon from '../Icon.vue'

const capabilities = [
  {
    icon: 'message',
    title: 'Hội thoại cá nhân và nhóm',
    description:
      'Tìm hội thoại bằng tiếng Việt có dấu hoặc không dấu, lọc tin chưa đọc và soạn tin nhắn mẫu.',
  },
  {
    icon: 'video',
    title: 'Phòng video dành cho ký hiệu',
    description:
      'Xem bố cục dành chỗ cho khuôn mặt và bàn tay, với phụ đề đặt ở vùng riêng bên dưới video.',
  },
  {
    icon: 'captions',
    title: 'Phụ đề có thể chỉnh sửa',
    description:
      'Đọc và sửa kết quả nhận diện mẫu trước khi hiển thị. Phòng gọi mẫu cũng có ô nhập phụ đề thủ công.',
  },
  {
    icon: 'mic',
    title: 'Kiểm tra thiết bị trước khi gọi',
    description:
      'Bật camera và micro theo quyền trình duyệt. Camera xem trước giúp bạn kiểm tra khung hình.',
  },
  {
    icon: 'users',
    title: 'Danh bạ và lối tắt liên hệ',
    description:
      'Tìm người trong danh bạ mẫu để mở hội thoại hoặc chuyển sang màn hình chuẩn bị cuộc gọi.',
  },
  {
    icon: 'book',
    title: 'Hướng dẫn cho đội ngũ',
    description:
      'Xem cách đặt camera, cấp quyền thiết bị và duyệt phụ đề trước khi bắt đầu thực hành.',
  },
]
</script>

<template>
  <section id="tinh-nang" class="about-section" aria-labelledby="about-capabilities-title">
    <header class="about-section-heading">
      <h2 id="about-capabilities-title">Tính năng có thể trải nghiệm</h2>
    </header>
    <div class="about-capabilities">
      <article v-for="item in capabilities" :key="item.title" class="about-capability">
        <span class="section-icon"><Icon :name="item.icon" /></span>
        <div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
        </div>
      </article>
    </div>
  </section>
</template>
