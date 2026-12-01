<script setup>
import { ref } from 'vue'
import ConversationList from '../components/chat/ConversationList.vue'
import ChatConversation from '../components/chat/ChatConversation.vue'
import ChatContextPanel from '../components/chat/ChatContextPanel.vue'
import NewChatDialog from '../components/chat/NewChatDialog.vue'

const props = defineProps({ chat: { type: Object, required: true } })
const emit = defineEmits(['back', 'open-chat', 'open-device', 'navigate', 'notify'])
const { selected, messages, draft, detailsOpen, send } = props.chat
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
      v-model="draft"
      :selected="selected"
      :messages="messages"
      :details-open="detailsOpen"
      @back="emit('back')"
      @open-device="emit('open-device', $event)"
      @toggle-details="detailsOpen = !detailsOpen"
      @send="send"
      @notify="emit('notify', $event)"
    />
    <ChatContextPanel
      :selected="selected"
      :details-open="detailsOpen"
      @close="detailsOpen = false"
      @open-device="emit('open-device', $event)"
      @navigate="emit('navigate', $event)"
    />
    <NewChatDialog ref="newChat" @open-chat="emit('open-chat', $event)" />
  </div>
</template>
