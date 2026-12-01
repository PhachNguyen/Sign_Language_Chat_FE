<script setup>
import Icon from '../Icon.vue'
import { callsHref } from '../../siteRoutes'

const sections = [
  {
    icon: 'lock',
    title: 'Quyền truy cập thiết bị',
    items: [
      'Người dùng chủ động bật camera hoặc micro và cấp quyền qua trình duyệt.',
      'Camera và micro được tắt khi rời màn hình. Video xem trước hiển thị trên thiết bị.',
      'Người dùng có thể xem lại và chỉnh sửa phụ đề trước khi chia sẻ.',
    ],
  },
  {
    icon: 'settings',
    title: 'Dịch vụ cần cấu hình',
    items: [
      'SignHub quản lý tài khoản, bạn bè và tin nhắn.',
      'WebRTC truyền video và phụ đề trong phòng gọi thử nghiệm.',
      'Sign Language AI nhận diện ký hiệu từ tọa độ do trình duyệt gửi.',
    ],
  },
]
</script>

<template>
  <section id="trien-khai" class="about-section" aria-labelledby="about-readiness-title">
    <header class="about-section-heading">
      <h2 id="about-readiness-title">Chuẩn bị triển khai</h2>
    </header>
    <div class="about-readiness">
      <article v-for="section in sections" :key="section.title" class="about-readiness-card">
        <h3><Icon :name="section.icon" /> {{ section.title }}</h3>
        <ul>
          <li v-for="item in section.items" :key="item">{{ item }}</li>
        </ul>
      </article>
    </div>
    <div class="about-next">
      <div>
        <h3>Xem thử phòng gọi Signa</h3>
        <p>Chọn một người trong danh bạ mẫu rồi kiểm tra camera và micro.</p>
      </div>
      <a class="primary-button site-launch" :href="callsHref">Dùng ứng dụng</a>
    </div>
  </section>
</template>
