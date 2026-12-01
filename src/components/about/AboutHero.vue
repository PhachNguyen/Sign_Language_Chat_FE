<script setup>
import Icon from '../Icon.vue'
import RecognitionDemo from '../RecognitionDemo.vue'
import { callsHref } from '../../siteRoutes'
</script>

<template>
  <header class="about-hero">
    <div class="about-hero-copy system-story">
      <p class="about-hero-label"><Icon name="sign" :size="18" /> Signa cho doanh nghiệp</p>
      <h1 id="about-title">Đưa ngôn ngữ ký&nbsp;hiệu <span>vào cuộc trò chuyện</span></h1>
      <p class="about-hero-intro">
        Khám phá cách đội ngũ có thể hỗ trợ khách hàng, trao đổi nội bộ và hướng dẫn nhân viên qua
        tin nhắn, video và phụ đề có thể chỉnh sửa.
      </p>
      <div class="about-actions">
        <a class="primary-button about-hero-primary" :href="callsHref">Dùng ứng dụng</a>
        <a class="outline-button about-hero-secondary" href="#tinh-nang">Khám phá tính năng</a>
      </div>
    </div>
    <RecognitionDemo />
  </header>
</template>
