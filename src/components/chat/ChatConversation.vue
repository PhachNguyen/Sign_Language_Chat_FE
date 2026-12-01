<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../Icon.vue'

const props = defineProps({
  selected: { type: Object, required: true },
  messages: { type: Array, required: true },
  detailsOpen: Boolean,
  live: Boolean,
  sending: Boolean,
  hasOlder: Boolean,
  historyPending: Boolean,
})
const draft = defineModel({ type: String, required: true })
const emit = defineEmits(['back', 'open-device', 'toggle-details', 'send', 'notify', 'load-older'])
const messageList = ref(null)
const sampleDay = computed(() => props.selected.day ?? 'Hôm nay')

function onDraftKeydown(event) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  emit('send')
}

watch([() => props.selected.id, () => props.messages.length], async ([id], previous) => {
  const list = messageList.value
  const previousHeight = list?.scrollHeight ?? 0
  const previousTop = list?.scrollTop ?? 0
  const nearBottom = list && previousHeight - previousTop - list.clientHeight < 90
  await nextTick()
  if (!list) return
  if (props.historyPending) list.scrollTop = previousTop + list.scrollHeight - previousHeight
  else if ((props.live && previous?.[0] !== id) || nearBottom || props.messages.at(-1)?.own) {
    list.scrollTop = list.scrollHeight
  } else if (previous?.[0] !== id) list.scrollTop = 0
})
</script>

<template>
  <section class="conversation" aria-label="Nội dung hội thoại">
    <header class="conversation-head">
      <button
        class="mobile-back icon-button"
        type="button"
        aria-label="Quay lại danh sách"
        @click="emit('back')"
      >
        <Icon name="back" />
      </button>
      <span class="avatar-holder"
        ><span :class="['avatar', selected.tone]">{{ selected.initials }}</span
        ><i v-if="selected.online" class="online-dot"></i
      ></span>
      <div class="head-person">
        <h2>{{ selected.name }}</h2>
        <span>{{
          selected.group
            ? (selected.memberCount ?? 8) + ' thành viên'
            : selected.online
              ? 'Đang hoạt động'
              : 'Không hoạt động'
        }}</span>
      </div>
      <div class="head-actions">
        <button
          v-if="!selected.group"
          type="button"
          class="outline-button video-button"
          aria-label="Gọi video"
          @click="emit('open-device', selected.id)"
        >
          <Icon name="video" /><span>Gọi video</span>
        </button>
        <button
          class="icon-button"
          type="button"
          :aria-label="detailsOpen ? 'Đóng thông tin hội thoại' : 'Xem thông tin hội thoại'"
          :aria-expanded="detailsOpen"
          @click="emit('toggle-details')"
        >
          <Icon name="info" />
        </button>
      </div>
    </header>
    <div
      ref="messageList"
      class="message-scroll"
      tabindex="0"
      aria-label="Tin nhắn trong hội thoại"
    >
      <div class="conversation-intro">
        <span :class="['avatar', selected.tone]">{{ selected.initials }}</span
        ><strong>{{ selected.name }}</strong
        ><span>{{ selected.group ? 'Hội thoại nhóm' : 'Hội thoại cá nhân' }}</span>
      </div>
      <button
        v-if="hasOlder"
        class="text-button"
        type="button"
        :disabled="historyPending"
        @click="emit('load-older')"
      >
        Tải tin nhắn cũ hơn
      </button>
      <div v-if="!live" class="day-divider">
        <span>{{ sampleDay }}</span>
      </div>
      <template v-for="(message, index) in messages" :key="message.id ?? index">
        <div
          v-if="
            live
              ? message.day && message.day !== messages[index - 1]?.day
              : selected.day && index === selected.messages.length
          "
          class="day-divider"
        >
          <span>{{ live ? message.day : 'Hôm nay' }}</span>
        </div>
        <div class="message-row" :class="{ own: message.own }">
          <span v-if="!message.own" :class="['avatar', 'message-avatar', selected.tone]">{{
            message.sender?.[0] ?? selected.initials
          }}</span>
          <div class="message-content">
            <span v-if="message.sender" class="sender">{{ message.sender }}</span>
            <div class="bubble">{{ message.text }}</div>
            <time>{{ message.time }}<template v-if="message.local"> · Tin nhắn mẫu</template></time>
          </div>
        </div>
      </template>
    </div>
    <form class="composer-area" @submit.prevent="emit('send')">
      <div class="composer">
        <button
          v-if="!live"
          type="button"
          class="icon-button"
          aria-label="Thêm tệp"
          @click="emit('notify', 'Tệp đính kèm sẽ khả dụng khi có dịch vụ chat.')"
        >
          <Icon name="paperclip" />
        </button>
        <label for="draft" class="sr-only">Nhập tin nhắn</label>
        <textarea
          id="draft"
          v-model="draft"
          rows="1"
          placeholder="Nhập tin nhắn…"
          @keydown="onDraftKeydown"
        ></textarea>
        <button
          class="primary-button square-button"
          type="submit"
          :disabled="!draft.trim() || sending"
          :aria-label="live ? 'Gửi tin nhắn' : 'Gửi tin nhắn mẫu'"
          :title="live ? 'Gửi tin nhắn' : 'Gửi tin nhắn mẫu'"
        >
          <Icon name="send" />
        </button>
      </div>
      <p v-if="!live" class="composer-tip">
        <Icon name="lock" :size="14" /> Tin nhắn mẫu chỉ hiển thị trong phiên này
      </p>
    </form>
  </section>
</template>
