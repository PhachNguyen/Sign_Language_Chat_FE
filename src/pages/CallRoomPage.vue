<script setup>
import { ref } from 'vue'
import Icon from '../components/Icon.vue'
import CaptionEditor from '../components/CaptionEditor.vue'
import MediaPreview from '../components/MediaPreview.vue'

defineProps({ selected: { type: Object, required: true } })
const emit = defineEmits(['navigate', 'leave'])
const caption = ref('')
const showCaptions = ref(true)

function addCaption(text) {
  caption.value = text
  showCaptions.value = true
}
</script>

<template>
  <section class="standard-page room-page">
    <header class="page-heading">
      <div>
        <h1>Cuộc gọi với {{ selected.name }}</h1>
        <p>Phòng xem trước · Chưa kết nối người tham gia</p>
      </div>
      <button type="button" class="outline-button danger-button" @click="emit('leave')">
        <Icon name="phone" /> Đóng phòng
      </button>
    </header>
    <div class="room-grid">
      <div class="room-stage">
        <div class="remote-stage camera-stage">
          <span class="stage-label"><i></i> {{ selected.name }}</span>
          <div class="stage-empty">
            <span :class="['avatar', selected.tone]">{{ selected.initials }}</span
            ><span>Chưa có video từ người tham gia</span>
          </div>
        </div>
        <MediaPreview compact />
        <section class="content-card caption-output">
          <div class="caption-heading">
            <h2><Icon name="captions" /> Phụ đề phòng gọi</h2>
            <button
              type="button"
              class="text-button"
              :aria-pressed="showCaptions"
              @click="showCaptions = !showCaptions"
            >
              {{ showCaptions ? 'Ẩn phụ đề' : 'Hiện phụ đề' }}
            </button>
          </div>
          <p v-if="showCaptions" aria-live="polite" :class="{ 'has-caption': caption }">
            {{ caption || 'Phụ đề hiển thị ở đây, bên dưới video.' }}
          </p>
        </section>
      </div>
      <div class="practice-side">
        <CaptionEditor @add="addCaption" />
        <section class="content-card">
          <div class="section-heading">
            <span class="section-icon"><Icon name="scan" /></span>
            <div>
              <h2>Nhận diện ký hiệu</h2>
              <p>
                Chưa kết nối mô hình AI. Bạn có thể thử quy trình duyệt kết quả mẫu trên trang thực
                hành.
              </p>
            </div>
          </div>
          <button type="button" class="outline-button" @click="emit('navigate', 'practice')">
            Thử kết quả mẫu <Icon name="arrow" />
          </button>
        </section>
      </div>
    </div>
  </section>
</template>
