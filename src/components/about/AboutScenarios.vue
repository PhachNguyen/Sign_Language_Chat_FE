<script setup>
import { computed, ref } from 'vue'
import Icon from '../Icon.vue'

const scenarios = [
  {
    icon: 'message',
    label: 'Chăm sóc khách hàng',
    title: 'Giải đáp yêu cầu qua chat và video',
    description:
      'Bắt đầu bằng tin nhắn để nắm yêu cầu. Khi cần trao đổi bằng ký hiệu, nhân viên có thể kiểm tra bố cục phòng gọi và xem cách hiển thị phụ đề trước khi áp dụng vào quy trình hỗ trợ.',
    steps: ['Mở hội thoại', 'Xem trước phòng gọi', 'Duyệt phụ đề'],
  },
  {
    icon: 'users',
    label: 'Họp nội bộ',
    title: 'Chuẩn bị cho cuộc họp có người dùng ký hiệu',
    description:
      'Kiểm tra vị trí camera để đồng nghiệp thấy rõ tay và nét mặt. Dùng vùng phụ đề bên dưới video để giữ khung hình tập trung vào người đang ký hiệu.',
    steps: ['Kiểm tra thiết bị', 'Chọn khung hình', 'Thử hiển thị phụ đề'],
  },
  {
    icon: 'book',
    label: 'Đào tạo nhân viên',
    title: 'Làm quen với cách duyệt phụ đề',
    description:
      'Nhân viên mới có thể dùng bài thực hành để chọn kết quả nhận diện mẫu, sửa nội dung và quan sát phụ đề hiển thị trước khi thử trong phòng gọi.',
    steps: ['Chọn kết quả mẫu', 'Sửa nội dung', 'Xem phụ đề'],
  },
]
const selectedIndex = ref(0)
const selected = computed(() => scenarios[selectedIndex.value])
</script>

<template>
  <section id="tinh-huong" class="about-section" aria-labelledby="about-scenarios-title">
    <header class="about-section-heading">
      <h2 id="about-scenarios-title">Signa trong công việc hằng ngày</h2>
      <p>Chọn một tình huống để xem cách đội ngũ có thể dùng Signa.</p>
    </header>
    <div class="about-scenarios">
      <div class="about-scenario-options" role="group" aria-label="Chọn tình huống sử dụng">
        <button
          v-for="(scenario, index) in scenarios"
          :key="scenario.label"
          type="button"
          :aria-pressed="index === selectedIndex"
          aria-controls="about-scenario-detail"
          @click="selectedIndex = index"
        >
          <Icon :name="scenario.icon" /><span>{{ scenario.label }}</span>
        </button>
      </div>
      <div id="about-scenario-detail" class="about-scenario-detail" aria-live="polite">
        <div :key="selected.label" class="system-step-content">
          <h3>{{ selected.title }}</h3>
          <p>{{ selected.description }}</p>
          <ol class="about-scenario-steps" aria-label="Các bước trải nghiệm">
            <li v-for="step in selected.steps" :key="step">{{ step }}</li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>
