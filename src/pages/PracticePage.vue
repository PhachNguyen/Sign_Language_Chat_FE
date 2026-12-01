<script setup>
import { ref } from 'vue'
import Icon from '../components/Icon.vue'
import CaptionEditor from '../components/CaptionEditor.vue'
import MediaPreview from '../components/MediaPreview.vue'
import LiveRecognition from '../components/LiveRecognition.vue'

const emit = defineEmits(['navigate'])
const caption = ref('')
const camera = ref(null)
const editor = ref(null)
</script>

<template>
  <section class="standard-page">
    <header class="page-heading">
      <div>
        <h1>Thực hành ký hiệu</h1>
        <p>Kiểm tra khung hình và làm quen với cách duyệt phụ đề.</p>
      </div>
      <button type="button" class="outline-button" @click="emit('navigate', 'guide')">
        <Icon name="book" /> Hướng dẫn
      </button>
    </header>
    <div class="practice-grid">
      <div class="content-card media-card">
        <div class="section-heading">
          <span class="section-icon"><Icon name="video" /></span>
          <div>
            <h2>Khung hình của bạn</h2>
            <p>Giữ khuôn mặt, vai và hai tay trong khung.</p>
          </div>
        </div>
        <MediaPreview @camera="camera = $event" />
      </div>
      <div class="practice-side">
        <LiveRecognition :video="camera" @use="editor?.append($event)" />
        <CaptionEditor ref="editor" practice @add="caption = $event" />
        <section class="content-card caption-output" aria-labelledby="practice-caption">
          <h2 id="practice-caption"><Icon name="captions" /> Phụ đề xem trước</h2>
          <p aria-live="polite" :class="{ 'has-caption': caption }">
            {{ caption || 'Phụ đề bạn thêm sẽ hiển thị tại đây.' }}
          </p>
        </section>
      </div>
    </div>
  </section>
</template>
