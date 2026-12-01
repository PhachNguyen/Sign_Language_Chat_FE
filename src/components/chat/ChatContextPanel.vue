<script setup>
import Icon from '../Icon.vue'

defineProps({ selected: { type: Object, required: true }, detailsOpen: Boolean })
const emit = defineEmits(['close', 'open-device', 'navigate'])
</script>

<template>
  <aside v-if="detailsOpen" class="context-panel details" aria-label="Thông tin hội thoại">
    <header>
      <h2>Thông tin hội thoại</h2>
      <button type="button" class="icon-button" aria-label="Đóng thông tin" @click="emit('close')">
        <Icon name="x" />
      </button>
    </header>
    <div class="detail-profile">
      <span :class="['avatar', selected.tone]">{{ selected.initials }}</span>
      <h3>{{ selected.name }}</h3>
      <p>
        {{
          selected.group
            ? (selected.memberCount ?? 8) + ' thành viên'
            : selected.online
              ? 'Đang hoạt động'
              : 'Không hoạt động'
        }}
      </p>
    </div>
    <button
      v-if="!selected.group"
      class="outline-button"
      type="button"
      @click="emit('open-device', selected.id)"
    >
      <Icon name="video" /> Kiểm tra trước khi gọi
    </button>
  </aside>
  <aside v-else class="context-panel call-context" aria-label="Trò chuyện bằng ký hiệu">
    <h2>Trò chuyện bằng ký hiệu</h2>
    <p>Thử khung hình và phụ đề trước khi vào phòng gọi.</p>
    <div class="context-demo">
      <div class="demo-photo">
        <img
          src="/signa-camera.webp"
          alt="Khung hình minh họa có khuôn mặt và bàn tay cùng xuất hiện"
          width="768"
          height="768"
        />
        <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <span class="stage-label"><i></i> Khung hình mẫu</span>
      </div>
      <div class="demo-caption">
        <Icon name="captions" />
        <div><small>Phụ đề mẫu</small><strong>Xin chào, mình là Minh Anh.</strong></div>
      </div>
    </div>
    <button
      class="outline-button context-action"
      type="button"
      @click="emit('navigate', 'practice')"
    >
      <Icon name="scan" /> Thử phụ đề ký hiệu <Icon name="arrow" />
    </button>
    <div class="context-guide">
      <Icon name="book" />
      <div>
        <strong>Chuẩn bị trước khi gọi</strong>
        <p>Đặt camera ngang tầm mắt để thấy rõ tay và khuôn mặt.</p>
        <button class="text-button" type="button" @click="emit('navigate', 'guide')">
          Xem hướng dẫn <Icon name="arrow" :size="16" />
        </button>
      </div>
    </div>
  </aside>
</template>
