<script setup>
import Icon from '../components/Icon.vue'
import MediaPreview from '../components/MediaPreview.vue'

defineProps({ selected: { type: Object, required: true }, live: Boolean })
const emit = defineEmits(['navigate'])
</script>

<template>
  <section class="standard-page device-page">
    <header class="page-heading">
      <div>
        <h1>Trước khi gọi</h1>
        <p>Kiểm tra thiết bị trước khi mở phòng với {{ selected.name }}.</p>
      </div>
    </header>
    <div class="practice-grid">
      <div class="content-card media-card"><MediaPreview /></div>
      <div class="content-card device-steps">
        <div class="section-heading">
          <span class="section-icon"><Icon name="scan" /></span>
          <div>
            <h2>Kiểm tra khung hình</h2>
            <p>Chuẩn bị để người xem thấy rõ ký hiệu.</p>
          </div>
        </div>
        <ul>
          <li><Icon name="check" /> Đặt camera ngang tầm mắt</li>
          <li><Icon name="check" /> Giữ khuôn mặt và hai tay trong khung</li>
          <li><Icon name="check" /> Để ánh sáng chiếu từ phía trước</li>
        </ul>
        <p class="feedback"><Icon name="lock" /> Thiết bị sẽ tắt khi bạn chuyển màn hình.</p>
        <button type="button" class="primary-button" @click="emit('navigate', 'room')">
          {{ live ? 'Vào phòng gọi' : 'Mở phòng xem trước' }} <Icon name="arrow" />
        </button>
      </div>
    </div>
  </section>
</template>
