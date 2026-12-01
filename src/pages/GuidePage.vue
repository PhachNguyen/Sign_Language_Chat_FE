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
    text: 'Trong trang Thực hành ký hiệu, chọn một kết quả mẫu, sửa lại câu trong ô soạn thảo rồi thêm vào vùng phụ đề. Trong phòng gọi mẫu, bạn cũng có thể nhập phụ đề thủ công.',
  },
  {
    title: 'Camera và micro được dùng thế nào?',
    text: 'Signa chỉ mở từng thiết bị khi bạn nhấn bật và cấp quyền cho trình duyệt. Hình ảnh xem trước được hiển thị tại chỗ, micro không phát lại âm thanh. Khi rời màn hình, ứng dụng tắt các thiết bị đang mở.',
  },
  {
    title: 'Bản trải nghiệm hỗ trợ những gì?',
    text: 'Bạn có thể gửi tin nhắn mẫu, thử camera và micro, soạn phụ đề và xem giao diện xác thực. Kết nối cuộc gọi, đồng bộ tin nhắn và nhận diện ký hiệu trực tiếp cần dịch vụ backend và mô hình AI.',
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
