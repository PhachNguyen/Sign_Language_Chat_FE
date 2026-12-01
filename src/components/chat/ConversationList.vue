<script setup>
import Icon from '../Icon.vue'
import { chats } from '../../conversations'

const props = defineProps({ chat: { type: Object, required: true } })
const { query, filter, filtered, selectedId, unreadCount, unread, lastMessage } = props.chat
const emit = defineEmits(['new-chat', 'open-chat', 'navigate'])
</script>

<template>
  <section class="chat-sidebar" aria-label="Danh sách hội thoại">
    <header class="sidebar-head">
      <div>
        <h1>Hội thoại</h1>
        <p>{{ chats.length }} cuộc trò chuyện</p>
      </div>
      <button
        class="primary-button square-button"
        type="button"
        aria-label="Tạo cuộc trò chuyện"
        title="Tạo cuộc trò chuyện"
        @click="emit('new-chat')"
      >
        <Icon name="plus" />
      </button>
    </header>
    <label class="search-box"
      ><Icon name="search" /><span class="sr-only">Tìm hội thoại</span
      ><input v-model="query" type="search" placeholder="Tìm hội thoại"
    /></label>
    <div class="filters" role="group" aria-label="Lọc hội thoại">
      <button type="button" :aria-pressed="filter === 'all'" @click="filter = 'all'">Tất cả</button>
      <button type="button" :aria-pressed="filter === 'unread'" @click="filter = 'unread'">
        Chưa đọc <span>{{ unreadCount }}</span>
      </button>
    </div>
    <div class="chat-list">
      <button
        v-for="chat in filtered"
        :key="chat.id"
        type="button"
        class="chat-item"
        :aria-pressed="selectedId === chat.id"
        @click="emit('open-chat', chat.id)"
      >
        <span class="avatar-holder"
          ><span :class="['avatar', chat.tone]">{{ chat.initials }}</span
          ><i v-if="chat.online" class="online-dot"></i
        ></span>
        <span class="chat-item-copy">
          <span class="item-line"
            ><strong>{{ chat.name }}</strong
            ><time>{{ lastMessage(chat)?.time ?? chat.time }}</time></span
          >
          <span class="item-line"
            ><span class="item-preview">{{
              lastMessage(chat) ? 'Bạn: ' + lastMessage(chat).text : chat.preview
            }}</span
            ><span v-if="unread(chat)" class="item-unread">{{ unread(chat) }}</span></span
          >
        </span>
      </button>
      <div v-if="!filtered.length" class="list-empty">
        <Icon name="search" :size="24" /><strong>Không có hội thoại phù hợp</strong>
        <p>Thử đổi từ khóa hoặc bộ lọc.</p>
      </div>
    </div>
    <button
      type="button"
      class="sidebar-practice text-button"
      @click="emit('navigate', 'practice')"
    >
      <Icon name="scan" /> Thực hành ký hiệu <Icon name="arrow" />
    </button>
  </section>
</template>
