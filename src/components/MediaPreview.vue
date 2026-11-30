<script setup>
import { onBeforeUnmount, ref, shallowReactive, watchPostEffect } from 'vue'
import Icon from './Icon.vue'

defineProps({ compact: Boolean })

const video = ref(null)
const streams = shallowReactive({ video: null, audio: null })
const errors = shallowReactive({ video: '', audio: '' })
const pending = shallowReactive({ video: false, audio: false })
let disposed = false

function stop(kind) {
  streams[kind]?.getTracks().forEach((track) => track.stop())
  streams[kind] = null
}

async function toggle(kind) {
  if (pending[kind]) return
  errors[kind] = ''
  if (streams[kind]) {
    stop(kind)
    return
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    errors[kind] = 'Hãy mở trang qua HTTPS hoặc localhost để kiểm tra thiết bị.'
    return
  }
  pending[kind] = true
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ [kind]: true })
    if (disposed) {
      stream.getTracks().forEach((track) => track.stop())
      return
    }
    streams[kind] = stream
    stream.getTracks().forEach((track) =>
      track.addEventListener('ended', () => {
        if (streams[kind] !== stream) return
        stop(kind)
        errors[kind] = 'Thiết bị đã ngắt kết nối. Bạn có thể thử bật lại.'
      }),
    )
  } catch (error) {
    if (disposed) return
    const device = kind === 'video' ? 'camera' : 'micro'
    if (error.name === 'NotAllowedError')
      errors[kind] = `Hãy cấp quyền truy cập ${device} rồi thử lại.`
    else if (error.name === 'NotFoundError')
      errors[kind] = `Không tìm thấy ${device} trên thiết bị này.`
    else errors[kind] = `Không thể mở ${device}. Hãy kiểm tra thiết bị và thử lại.`
  } finally {
    pending[kind] = false
  }
}

watchPostEffect(() => {
  if (video.value) video.value.srcObject = streams.video
})

onBeforeUnmount(() => {
  disposed = true
  stop('video')
  stop('audio')
})
</script>

<template>
  <section class="media-preview" aria-label="Kiểm tra thiết bị">
    <div class="camera-stage" :class="{ compact }">
      <video
        v-show="streams.video"
        ref="video"
        autoplay
        muted
        playsinline
        aria-label="Hình ảnh xem trước từ camera của bạn"
      ></video>
      <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="stage-label"
        ><i :class="{ ready: streams.video }"></i
        >{{ streams.video ? 'Camera đang bật' : 'Camera đang tắt' }}</span
      >
      <div v-if="!streams.video" class="stage-empty">
        <Icon name="video-off" :size="28" />
        <span>Bật camera để kiểm tra khung hình</span>
      </div>
    </div>
    <div class="media-controls">
      <button
        class="outline-button"
        type="button"
        :disabled="pending.video"
        :aria-pressed="!!streams.video"
        @click="toggle('video')"
      >
        <Icon :name="streams.video ? 'video' : 'video-off'" />
        {{ pending.video ? 'Đang mở camera' : streams.video ? 'Tắt camera' : 'Bật camera' }}
      </button>
      <button
        class="outline-button"
        type="button"
        :disabled="pending.audio"
        :aria-pressed="!!streams.audio"
        @click="toggle('audio')"
      >
        <Icon :name="streams.audio ? 'mic' : 'mic-off'" />
        {{ pending.audio ? 'Đang mở micro' : streams.audio ? 'Tắt micro' : 'Bật micro' }}
      </button>
    </div>
    <p v-if="errors.video || errors.audio" class="feedback error" role="alert">
      {{ [errors.video, errors.audio].filter(Boolean).join(' ') }}
    </p>
    <p class="media-note"><Icon name="lock" /> Camera và micro chỉ dùng trên thiết bị này</p>
  </section>
</template>
