<script setup>
import { ref, watchPostEffect } from 'vue'
import Icon from '../components/Icon.vue'
import CaptionEditor from '../components/CaptionEditor.vue'
import MediaPreview from '../components/MediaPreview.vue'
import LiveRecognition from '../components/LiveRecognition.vue'

const props = defineProps({
  selected: { type: Object, required: true },
  callMode: Boolean,
  ready: Boolean,
  callState: String,
  local: Object,
  remote: Object,
  receivedCaption: String,
})
const emit = defineEmits(['leave', 'start', 'caption'])
const caption = ref('')
const showCaptions = ref(true)
const camera = ref(null)
const editor = ref(null)
const remoteVideo = ref(null)

watchPostEffect(() => {
  if (remoteVideo.value) remoteVideo.value.srcObject = props.remote ?? null
})

function addCaption(text) {
  caption.value = text
  showCaptions.value = true
  emit('caption', text)
}
</script>

<template>
  <section class="standard-page room-page">
    <header class="page-heading">
      <div>
        <h1>Cuộc gọi với {{ selected.name }}</h1>
        <p>
          {{
            callMode
              ? callState || 'Sẵn sàng gọi qua SignHub'
              : 'Phòng xem trước · Chưa kết nối người tham gia'
          }}
        </p>
      </div>
      <button type="button" class="outline-button danger-button" @click="emit('leave')">
        <Icon name="phone" /> Đóng phòng
      </button>
    </header>
    <div class="room-grid">
      <div class="room-stage">
        <div class="remote-stage camera-stage">
          <span class="stage-label"><i></i> {{ selected.name }}</span>
          <video
            v-if="remote"
            ref="remoteVideo"
            class="remote-video"
            autoplay
            playsinline
            controls
            aria-label="Video người tham gia"
          ></video>
          <div v-else class="stage-empty">
            <span :class="['avatar', selected.tone]">{{ selected.initials }}</span
            ><span>Chưa có video từ người tham gia</span>
          </div>
        </div>
        <button
          v-if="callMode && !callState"
          class="primary-button"
          type="button"
          :disabled="!ready"
          @click="emit('start')"
        >
          <Icon name="video" /> {{ ready ? 'Bắt đầu gọi video' : 'Đang kết nối SignHub…' }}
        </button>
        <MediaPreview
          compact
          :call-mode="callMode"
          :call-stream="local"
          @camera="camera = $event"
        />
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
          <p v-if="showCaptions && receivedCaption" class="has-caption" aria-live="polite">
            {{ selected.name }} · {{ receivedCaption }}
          </p>
        </section>
      </div>
      <div class="practice-side">
        <LiveRecognition :video="camera" @use="editor?.append($event)" />
        <CaptionEditor ref="editor" @add="addCaption" />
      </div>
    </div>
  </section>
</template>
