<script setup>
import { onMounted, ref } from 'vue'
import Icon from '../components/Icon.vue'

const emit = defineEmits(['navigate'])
const steps = [
  {
    icon: 'video',
    title: 'Chuẩn bị khung hình',
    detail:
      'Bạn bật camera và đặt thiết bị sao cho khuôn mặt, vai và hai tay đều nằm trong khung hình. Bạn có thể kiểm tra camera ngay trong bản trải nghiệm.',
    example: 'Khuôn mặt và bàn tay cùng xuất hiện',
  },
  {
    icon: 'scan',
    title: 'Nhận diện ký hiệu',
    detail:
      'Khi được tích hợp, MediaPipe trích xuất các điểm mốc của tư thế và hai bàn tay. Mô hình AI phân tích chuỗi điểm mốc để gợi ý từ hoặc cụm từ.',
    example: 'Gợi ý minh họa · Xin chào',
  },
  {
    icon: 'captions',
    title: 'Duyệt phụ đề',
    detail:
      'Bạn đọc lại và chỉnh sửa gợi ý trước khi thêm phụ đề. Phụ đề nằm ở vùng riêng bên dưới video để người xem vẫn quan sát được ký hiệu.',
    example: 'Phụ đề mẫu · Xin chào, mình là Minh Anh.',
  },
]

const heading = ref(null)
const activeStep = ref(0)

onMounted(() => heading.value?.focus())
</script>

<template>
  <section class="standard-page system-page" aria-labelledby="system-page-title">
    <button class="text-button system-back" type="button" @click="emit('navigate', 'about')">
      <Icon name="back" /> Về giới thiệu
    </button>
    <header class="system-workflow-head">
      <h1 id="system-page-title" ref="heading" tabindex="-1">Cách hệ thống hoạt động</h1>
      <p>Từ khung hình camera đến phụ đề mà người dùng có thể kiểm tra và chỉnh sửa.</p>
    </header>

    <div class="system-workflow">
      <ol class="system-steps" aria-label="Các bước xử lý ký hiệu">
        <li v-for="(step, index) in steps" :key="step.icon">
          <button
            class="system-step"
            type="button"
            :aria-pressed="index === activeStep"
            aria-controls="system-step-detail"
            @click="activeStep = index"
          >
            <span class="system-step-number">{{ index + 1 }}</span
            ><span>{{ step.title }}</span
            ><Icon name="arrow" />
          </button>
        </li>
      </ol>
      <section id="system-step-detail" class="content-card system-step-detail" aria-live="polite">
        <div :key="activeStep" class="system-step-content">
          <span class="section-icon"><Icon :name="steps[activeStep].icon" /></span>
          <h2>{{ steps[activeStep].title }}</h2>
          <p>{{ steps[activeStep].detail }}</p>
          <div class="system-step-example">
            <Icon :name="steps[activeStep].icon" /> {{ steps[activeStep].example }}
          </div>
        </div>
      </section>
    </div>

    <div class="system-availability">
      <Icon name="info" />
      <p>
        Bản trải nghiệm hiện hỗ trợ kiểm tra thiết bị và duyệt phụ đề mẫu. Nhận diện trực tiếp và
        gọi video giữa hai người cần kết nối các dịch vụ tương ứng.
      </p>
      <button type="button" class="outline-button" @click="emit('navigate', 'practice')">
        Mở trang thực hành <Icon name="arrow" />
      </button>
    </div>
  </section>
</template>
