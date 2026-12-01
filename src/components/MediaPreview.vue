<script setup>
import { computed, onBeforeUnmount, ref, shallowReactive, watch, watchPostEffect } from 'vue'
import Icon from './Icon.vue'

const props = defineProps({ compact: Boolean, callMode: Boolean, callStream: Object })
const emit = defineEmits(['camera'])

const video = ref(null)
const streams = shallowReactive({ video: null, audio: null })
const errors = shallowReactive({ video: '', audio: '' })
const pending = shallowReactive({ video: false, audio: false })
const callEnabled = shallowReactive({ video: false, audio: false })
const cameraOn = computed(() => (props.callMode ? callEnabled.video : Boolean(streams.video)))
const microOn = computed(() => (props.callMode ? callEnabled.audio : Boolean(streams.audio)))
let disposed = false

watch(
  () => props.callStream,
  (stream) => {
    callEnabled.video = Boolean(stream?.getVideoTracks()[0]?.enabled)
    callEnabled.audio = Boolean(stream?.getAudioTracks()[0]?.enabled)
  },
  { immediate: true },
)

function stop(kind) {
  streams[kind]?.getTracks().forEach((track) => track.stop())
  streams[kind] = null
}

async function toggle(kind) {
  if (props.callMode) {
    const track = props.callStream?.getTracks().find((track) => track.kind === kind)
    if (track) {
      track.enabled = !track.enabled
      callEnabled[kind] = track.enabled
    }
    return
  }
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
  if (video.value)
    video.value.srcObject = props.callMode ? (props.callStream ?? null) : streams.video
  emit('camera', cameraOn.value ? video.value : null)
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
        v-show="cameraOn"
        ref="video"
        autoplay
        muted
        playsinline
        aria-label="Hình ảnh xem trước từ camera của bạn"
      ></video>
      <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="stage-label"
        ><i :class="{ ready: cameraOn }"></i
        >{{ cameraOn ? 'Camera đang bật' : 'Camera đang tắt' }}</span
      >
      <div v-if="!cameraOn" class="stage-empty">
        <Icon name="video-off" :size="28" />
        <span>{{
          callMode && !callStream
            ? 'Camera sẽ mở khi bắt đầu cuộc gọi'
            : 'Bật camera để kiểm tra khung hình'
        }}</span>
      </div>
    </div>
    <div class="media-controls">
      <button
        class="outline-button"
        type="button"
        :disabled="pending.video || (callMode && !callStream?.getVideoTracks().length)"
        :aria-pressed="cameraOn"
        @click="toggle('video')"
      >
        <Icon :name="cameraOn ? 'video' : 'video-off'" />
        {{ pending.video ? 'Đang mở camera' : cameraOn ? 'Tắt camera' : 'Bật camera' }}
      </button>
      <button
        class="outline-button"
        type="button"
        :disabled="pending.audio || (callMode && !callStream?.getAudioTracks().length)"
        :aria-pressed="microOn"
        @click="toggle('audio')"
      >
        <Icon :name="microOn ? 'mic' : 'mic-off'" />
        {{ pending.audio ? 'Đang mở micro' : microOn ? 'Tắt micro' : 'Bật micro' }}
      </button>
    </div>
    <p v-if="errors.video || errors.audio" class="feedback error" role="alert">
      {{ [errors.video, errors.audio].filter(Boolean).join(' ') }}
    </p>
    <p class="media-note">
      <Icon name="lock" />
      {{
        callMode
          ? 'Camera và micro được chia sẻ trong cuộc gọi.'
          : 'Bản xem trước video và âm thanh thiết bị chỉ ở trình duyệt.'
      }}
    </p>
  </section>
</template>
