<script setup>
import { ref } from 'vue'
import ConversationList from '../components/chat/ConversationList.vue'
import ChatConversation from '../components/chat/ChatConversation.vue'
import ChatContextPanel from '../components/chat/ChatContextPanel.vue'
import NewChatDialog from '../components/chat/NewChatDialog.vue'

const props = defineProps({ chat: { type: Object, required: true } })
const emit = defineEmits(['back', 'open-chat', 'open-device', 'navigate', 'notify', 'open-person'])
const {
  selected,
  messages,
  draft,
  detailsOpen,
  send,
  live,
  people,
  sending,
  hasOlder,
  historyPending,
  loadOlder,
} = props.chat
const newChat = ref(null)
</script>

<template>
  <div class="chat-layout">
    <ConversationList
      :chat="chat"
      @new-chat="newChat?.show()"
      @open-chat="emit('open-chat', $event)"
      @navigate="emit('navigate', $event)"
    />
    <ChatConversation
      v-if="selected"
      v-model="draft"
      :selected="selected"
      :messages="messages"
      :details-open="detailsOpen"
      :live="live"
      :sending="sending"
      :has-older="hasOlder"
      :history-pending="historyPending"
      @load-older="loadOlder"
      @back="emit('back')"
      @open-device="emit('open-device', $event)"
      @toggle-details="detailsOpen = !detailsOpen"
      @send="send"
      @notify="emit('notify', $event)"
    />
    <section v-else class="conversation empty-card content-card">
      <h2>Chọn một người bạn để bắt đầu</h2>
      <button type="button" class="outline-button" @click="emit('navigate', 'contacts')">
        Mở danh sách bạn bè
      </button>
    </section>
    <ChatContextPanel
      v-if="selected"
      :selected="selected"
      :details-open="detailsOpen"
      @close="detailsOpen = false"
      @open-device="emit('open-device', $event)"
      @navigate="emit('navigate', $event)"
    />
    <NewChatDialog ref="newChat" :people="people" @open-chat="emit('open-person', $event)" />
  </div>
</template>
