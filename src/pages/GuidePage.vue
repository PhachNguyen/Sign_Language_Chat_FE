<script setup>
import Icon from '../components/Icon.vue'

const emit = defineEmits(['navigate'])

const topics = [
  {
    title: 'Đặt camera để tay và mặt cùng xuất hiện',
    text: 'Đặt camera ngang tầm mắt. Lùi đủ xa để thấy đầu, vai và hai tay trong suốt lúc ra ký hiệu. Dùng ánh sáng từ phía trước để người xem nhìn rõ bàn tay và nét mặt.',
  },
  {
    title: 'Xem lại phụ đề trước khi chia sẻ',
    text: 'Bật camera và nhận diện AI, chọn kết quả để đưa vào bản nháp rồi chỉnh lại câu trước khi thêm phụ đề. Bạn cũng có thể nhập thủ công hoặc dùng câu mẫu trong trang Thực hành ký hiệu.',
  },
  {
    title: 'Camera và micro được dùng thế nào?',
    text: 'Signa mở thiết bị khi bạn chủ động bật, bắt đầu hoặc chấp nhận cuộc gọi và cấp quyền. Bản xem trước hiển thị tại chỗ. Khi bật AI, máy chủ nhận tọa độ cơ thể và tay. Rời phòng gọi hoặc màn hình thực hành sẽ dừng thiết bị.',
  },
  {
    title: 'Khi nào cần đăng nhập?',
    text: 'Đăng nhập SignHub để tải bạn bè và gửi tin nhắn thật. Bạn có thể kiểm tra thiết bị và thực hành nhận diện ký hiệu mà không cần tài khoản.',
  },
]
</script>

<template>
  <section class="standard-page">
    <header class="page-heading">
      <div>
        <h1>Hướng dẫn sử dụng</h1>
        <p>Chuẩn bị khung hình, kiểm tra thiết bị và thử phụ đề.</p>
      </div>
      <button type="button" class="primary-button" @click="emit('navigate', 'practice')">
        <Icon name="scan" /> Mở trang thực hành
      </button>
    </header>
    <div class="guide-grid">
      <div class="content-card guide-list">
        <details v-for="topic in topics" :key="topic.title">
          <summary>{{ topic.title }}<Icon name="chevron" /></summary>
          <p>{{ topic.text }}</p>
        </details>
      </div>
      <div class="content-card guide-photo">
        <div class="demo-photo">
          <img
            src="/signa-camera.webp"
            alt="Ví dụ chọn khung hình thấy rõ tay và khuôn mặt"
            width="768"
            height="768"
          />
          <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        </div>
        <p><Icon name="check" /> Giữ tay và mặt trong cùng khung hình</p>
      </div>
    </div>
  </section>
</template>
