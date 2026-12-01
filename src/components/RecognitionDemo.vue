<script setup>
import { onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

const phase = ref('idle')
let demoTimer

function finishDemo() {
  phase.value = 'complete'
}

function playDemo() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishDemo()
    return
  }
  phase.value = 'playing'
  demoTimer = setTimeout(finishDemo, 1100)
}
onBeforeUnmount(() => clearTimeout(demoTimer))
</script>

<template>
  <figure class="system-demo">
    <div class="system-demo-head"><Icon name="video" /><span>Mô phỏng nhận diện ký hiệu</span></div>
    <div class="demo-photo system-demo-photo">
      <img
        src="/signa-camera.webp"
        alt="Người dùng đưa một tay lên ngang vai trong khung hình cuộc gọi"
        width="768"
        height="768"
      />
      <span class="stage-label"><i></i> Khung hình mẫu</span>
      <div class="frame-guide" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
        <span v-if="phase === 'playing'" class="system-scan"></span>
      </div>
    </div>
    <figcaption>
      <div class="system-demo-caption" role="status">
        <Icon name="captions" />
        <div>
          <span>Phụ đề mô phỏng</span
          ><strong>{{
            phase === 'idle'
              ? 'Sẵn sàng xem mô phỏng'
              : phase === 'playing'
                ? 'Đang phân tích khung hình…'
                : 'Xin chào, mình là Minh Anh.'
          }}</strong>
        </div>
      </div>
      <button
        type="button"
        class="outline-button"
        :disabled="phase === 'playing'"
        @click="playDemo"
      >
        {{ phase === 'complete' ? 'Xem lại' : 'Chạy mô phỏng' }}
      </button>
    </figcaption>
  </figure>
</template>
