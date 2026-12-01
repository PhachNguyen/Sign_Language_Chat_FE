<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { io } from 'socket.io-client'
import Icon from './Icon.vue'

const props = defineProps({ video: { type: Object, default: null } })
const emit = defineEmits(['use'])
const aiUrl = (import.meta.env.VITE_SIGN_AI_URL || '').trim()
const enabled = ref(false)
const status = ref('')
const result = ref(null)
let session

const states = {
  waiting: 'Đưa hai tay vào khung hình',
  collecting: 'Đang thu thập chuyển động…',
  confirming: 'Đang xác nhận ký hiệu…',
  uncertain: 'Chưa nhận diện rõ. Hãy thử ký hiệu lại.',
  recognized: 'Đã nhận diện ký hiệu',
  error: 'Máy chủ AI không xử lý được tọa độ.',
}

function stop(message = '') {
  const previous = session
  session = null
  enabled.value = false
  status.value = message
  if (!previous) return
  cancelAnimationFrame(previous.frame)
  previous.socket?.disconnect()
  if (!previous.busy) previous.tracker?.close().catch(() => {})
}

function processFrame(current, stamp) {
  if (session !== current) return
  current.frame = requestAnimationFrame((next) => processFrame(current, next))
  const video = props.video
  if (
    !current.socket.connected ||
    current.busy ||
    stamp < current.nextFrame ||
    !video ||
    video.readyState < 2 ||
    video.currentTime === current.lastVideoTime
  )
    return
  current.nextFrame = stamp + 45
  current.lastVideoTime = video.currentTime
  current.busy = true
  current.tracker
    .send({ image: video })
    .catch(() => {
      if (session === current) stop('Không thể trích xuất tọa độ từ camera.')
    })
    .finally(() => {
      current.busy = false
      if (session !== current) current.tracker.close().catch(() => {})
    })
}

async function start() {
  if (!props.video || !aiUrl || session) return
  const current = { frame: 0, busy: false, nextFrame: 0, lastVideoTime: -1 }
  session = current
  enabled.value = true
  result.value = null
  status.value = 'Đang kết nối với máy chủ AI…'
  try {
    const { createTracker } = await import('../services/holistic')
    if (session !== current) return
    current.socket = io(aiUrl, {
      autoConnect: false,
      timeout: 7000,
      forceNew: true,
      reconnectionAttempts: 3,
    })
    current.tracker = await createTracker((landmarks) => {
      if (session !== current || !current.socket.connected) return
      current.socket.volatile.emit('landmarks', { landmarks })
    })
    if (session !== current) {
      await current.tracker.close()
      return
    }
    current.socket.on('connect', () => {
      status.value = states.waiting
    })
    current.socket.on('connect_error', () => {
      status.value = 'Không kết nối được AI. Đang thử lại…'
    })
    current.socket.on('disconnect', () => {
      if (session === current) status.value = 'Đã ngắt kết nối AI.'
    })
    current.socket.io.on('reconnect_failed', () => {
      if (session === current) stop('Không thể kết nối máy chủ AI.')
    })
    current.socket.on('prediction', (event) => {
      if (session !== current) return
      if (performance.now() < current.cooldown) return
      status.value = states[event?.state] ?? ''
      if (event?.state === 'recognized' && typeof event.text === 'string' && event.text.trim()) {
        result.value = { text: event.text, confidence: event.confidence }
        current.cooldown = performance.now() + 750
        current.nextFrame = current.cooldown
        current.socket.emit('reset')
      }
    })
    current.socket.connect()
    current.frame = requestAnimationFrame((stamp) => processFrame(current, stamp))
  } catch {
    if (session === current) stop('Không thể khởi tạo nhận diện ký hiệu.')
  }
}

watch(
  () => props.video,
  (value) => {
    if (!value && enabled.value) stop('Đã dừng nhận diện vì camera đã tắt.')
  },
)
onBeforeUnmount(() => stop())
</script>

<template>
  <section class="content-card">
    <div class="section-heading">
      <span class="section-icon"><Icon name="scan" /></span>
      <div>
        <h2>Nhận diện ký hiệu</h2>
        <p>
          {{
            aiUrl
              ? 'Chỉ gửi tọa độ cơ thể và tay đến máy chủ AI khi bạn bật nhận diện.'
              : 'Cấu hình máy chủ AI để nhận diện từ camera.'
          }}
        </p>
      </div>
    </div>
    <button
      v-if="aiUrl"
      type="button"
      class="outline-button"
      :disabled="!video"
      :aria-pressed="enabled"
      @click="enabled ? stop() : start()"
    >
      {{ enabled ? 'Dừng nhận diện' : 'Bật nhận diện AI' }}
    </button>
    <p v-if="aiUrl && !video" class="feedback">Bật camera trước khi bắt đầu.</p>
    <p v-if="status" class="feedback" role="status">{{ status }}</p>
    <div v-if="result" class="caption-output">
      <p class="has-caption">
        {{ result.text
        }}<small v-if="Number.isFinite(result.confidence)">
          · {{ Math.round(result.confidence * 100) }}%</small
        >
      </p>
      <button class="text-button" type="button" @click="emit('use', result.text)">
        Thêm vào bản nháp phụ đề
      </button>
    </div>
  </section>
</template>
