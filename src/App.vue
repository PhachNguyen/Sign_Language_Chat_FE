<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppSidebar from './components/layout/AppSidebar.vue'
import WorkspaceHeader from './components/layout/WorkspaceHeader.vue'
import MobileNav from './components/layout/MobileNav.vue'
import CallHeader from './components/layout/CallHeader.vue'
import AppToast from './components/layout/AppToast.vue'
import Icon from './components/Icon.vue'
import ChatPage from './pages/ChatPage.vue'
import PracticePage from './pages/PracticePage.vue'
import ContactsPage from './pages/ContactsPage.vue'
import CallsPage from './pages/CallsPage.vue'
import LandingPage from './pages/LandingPage.vue'
import WorkflowPage from './pages/WorkflowPage.vue'
import GuidePage from './pages/GuidePage.vue'
import SettingsPage from './pages/SettingsPage.vue'
import DevicePage from './pages/DevicePage.vue'
import CallRoomPage from './pages/CallRoomPage.vue'
import AuthPage from './pages/AuthPage.vue'
import { useConversations } from './composables/useConversations'
import { useTheme } from './composables/useTheme'
import { useSignHub } from './composables/useSignHub'
import { useVideoCall } from './composables/useVideoCall'
import { pageFromHash, pageHashes } from './siteRoutes'

const page = ref(pageFromHash(window.location.hash))
const mobileOpen = ref(false)
const roomReturn = ref('chat')
const contactQuery = ref('')
const authMode = ref('login')
const notice = ref('')
const hub = useSignHub(page, inform)
const chat = useConversations(hub, inform)
const { selectedId, selected, unreadCount, detailsOpen, selectChat } = chat
const { enabled, signedIn, user, requests, error: backendError, connecting } = hub
const { people } = chat
const call = useVideoCall(user, inform)
const { ready: callReady, incoming, state: callState, local, remote, receivedCaption } = call
const callAvailable = computed(() => call.available.value && selected.value?.peerId != null)
const caller = computed(() => {
  const id = incoming.value?.fromUserId
  if (id == null) return null
  return hub.conversations.value.find((conversation) => String(conversation.peerId) === String(id))
})
const { theme, setTheme } = useTheme()
const fullPage = computed(() => ['device', 'room', 'auth'].includes(page.value))

function showPage(id) {
  const changed = page.value !== id
  if (changed && page.value === 'room') call.finish()
  page.value = id
  mobileOpen.value = false
  detailsOpen.value = false
  if (changed && (id !== 'about' || !window.location.hash)) {
    nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  }
}

function navigate(id) {
  const hash = pageHashes[id]
  if (hash !== undefined && hash !== window.location.hash) {
    history.pushState(null, '', window.location.pathname + window.location.search + hash)
  }
  showPage(id)
}

function syncLocation() {
  const nextPage = pageFromHash(window.location.hash)
  if (nextPage !== page.value) showPage(nextPage)
}

function openChat(id) {
  navigate('chat')
  selectChat(id)
  mobileOpen.value = true
}

async function openPerson(id, destination = 'chat') {
  try {
    const conversationId = signedIn.value ? await hub.openPerson(id) : id
    if (destination === 'device') openDevice(conversationId)
    else openChat(conversationId)
  } catch (error) {
    if (error.name !== 'AbortError') inform(error.message)
  }
}

function openDevice(id) {
  roomReturn.value = page.value
  selectedId.value = id
  navigate('device')
}

function acceptCall() {
  const invite = incoming.value
  if (!invite || !caller.value) return
  roomReturn.value = ['chat', 'contacts', 'calls'].includes(page.value) ? page.value : 'calls'
  selectedId.value = caller.value.id
  navigate('room')
  call.begin(invite.fromUserId, invite)
}

watch(selected, (item) => {
  if (!item && fullPage.value && page.value !== 'auth') navigate('calls')
})

function leaveCall() {
  if (roomReturn.value === 'chat') openChat(selectedId.value)
  else navigate(roomReturn.value)
}

let noticeTimer
function inform(message) {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 4800)
}

window.addEventListener('popstate', syncLocation)
window.addEventListener('hashchange', syncLocation)

onBeforeUnmount(() => {
  clearTimeout(noticeTimer)
  window.removeEventListener('popstate', syncLocation)
  window.removeEventListener('hashchange', syncLocation)
})
</script>

<template>
  <LandingPage v-if="page === 'about'" />
  <div v-else :class="['app-shell', { 'full-screen': fullPage }]">
    <AppSidebar
      v-if="!fullPage"
      :page="page"
      :unread-count="unreadCount"
      :user="user"
      @navigate="navigate"
    />

    <main class="workspace" :class="{ 'mobile-open': mobileOpen && page === 'chat' }">
      <template v-if="!fullPage">
        <WorkspaceHeader
          :page="page"
          :live="signedIn"
          :backend-enabled="enabled"
          @navigate="navigate"
        />
        <p v-if="connecting" class="integration-status" role="status">
          Đang khôi phục phiên SignHub…
        </p>
        <p v-else-if="backendError" class="integration-status" role="alert">
          {{ backendError }}
          <button v-if="signedIn" type="button" class="text-button" @click="hub.refresh">
            Thử lại
          </button>
        </p>
        <ChatPage
          v-if="page === 'chat'"
          :chat="chat"
          @back="mobileOpen = false"
          @open-chat="openChat"
          @open-person="openPerson"
          @open-device="openDevice"
          @navigate="navigate"
          @notify="inform"
        />
        <PracticePage v-else-if="page === 'practice'" @navigate="navigate" />
        <ContactsPage
          v-else-if="page === 'contacts'"
          v-model="contactQuery"
          :people="people"
          :invitations="requests"
          :search-users="signedIn ? hub.searchUsers : undefined"
          :update-friend="signedIn ? hub.updateFriend : undefined"
          @open-chat="openPerson"
          @open-device="openPerson($event, 'device')"
          @notify="inform"
        />
        <CallsPage
          v-else-if="page === 'calls'"
          :people="people"
          @open-device="openPerson($event, 'device')"
        />
        <WorkflowPage v-else-if="page === 'workflow'" @navigate="navigate" />
        <GuidePage v-else-if="page === 'guide'" @navigate="navigate" />
        <SettingsPage
          v-else
          :theme="theme"
          :user="user"
          @logout="hub.logout"
          @set-theme="setTheme"
          @navigate="navigate"
        />
      </template>
      <template v-else-if="page === 'device' || page === 'room'">
        <CallHeader :room-return="roomReturn" :live="callAvailable" @leave="leaveCall" />
        <DevicePage
          v-if="page === 'device' && selected"
          :selected="selected"
          :live="callAvailable"
          @navigate="navigate"
        />
        <CallRoomPage
          v-else-if="selected"
          :selected="selected"
          :call-mode="callAvailable"
          :ready="callReady"
          :call-state="callState"
          :local="local"
          :remote="remote"
          :received-caption="receivedCaption"
          @start="call.begin(selected.peerId)"
          @caption="call.sendCaption"
          @leave="leaveCall"
        />
      </template>
      <AuthPage
        v-else
        v-model="authMode"
        :authenticate="enabled ? hub.authenticate : undefined"
        @navigate="navigate"
        @notify="inform"
      />
    </main>

    <MobileNav v-if="!fullPage" :page="page" @navigate="navigate" />
    <AppToast v-if="notice" :notice="notice" @dismiss="notice = ''" />
  </div>
  <section v-if="incoming" class="toast incoming-call" aria-label="Cuộc gọi đến">
    <Icon name="video" />
    <strong>{{
      caller ? caller.name + ' đang gọi' : 'Cuộc gọi từ tài khoản chưa có hội thoại'
    }}</strong>
    <button v-if="caller" type="button" class="primary-button" @click="acceptCall">
      Chấp nhận
    </button>
    <button type="button" class="outline-button" @click="call.finish()">Từ chối</button>
  </section>
</template>
