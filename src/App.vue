<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import AppSidebar from './components/layout/AppSidebar.vue'
import WorkspaceHeader from './components/layout/WorkspaceHeader.vue'
import MobileNav from './components/layout/MobileNav.vue'
import CallHeader from './components/layout/CallHeader.vue'
import AppToast from './components/layout/AppToast.vue'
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
import { pageFromHash, pageHashes } from './siteRoutes'

const page = ref(pageFromHash(window.location.hash))
const mobileOpen = ref(false)
const roomReturn = ref('chat')
const contactQuery = ref('')
const authMode = ref('login')
const notice = ref('')
const chat = useConversations()
const { selectedId, selected, unreadCount, detailsOpen, selectChat } = chat
const { theme, setTheme } = useTheme()
const fullPage = computed(() => ['device', 'room', 'auth'].includes(page.value))

function showPage(id) {
  const changed = page.value !== id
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

function openDevice(id) {
  roomReturn.value = page.value
  selectedId.value = id
  navigate('device')
}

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
    <AppSidebar v-if="!fullPage" :page="page" :unread-count="unreadCount" @navigate="navigate" />

    <main class="workspace" :class="{ 'mobile-open': mobileOpen && page === 'chat' }">
      <template v-if="!fullPage">
        <WorkspaceHeader :page="page" @navigate="navigate" />
        <ChatPage
          v-if="page === 'chat'"
          :chat="chat"
          @back="mobileOpen = false"
          @open-chat="openChat"
          @open-device="openDevice"
          @navigate="navigate"
          @notify="inform"
        />
        <PracticePage v-else-if="page === 'practice'" @navigate="navigate" />
        <ContactsPage
          v-else-if="page === 'contacts'"
          v-model="contactQuery"
          @open-chat="openChat"
          @open-device="openDevice"
          @notify="inform"
        />
        <CallsPage v-else-if="page === 'calls'" @open-device="openDevice" />
        <WorkflowPage v-else-if="page === 'workflow'" @navigate="navigate" />
        <GuidePage v-else-if="page === 'guide'" @navigate="navigate" />
        <SettingsPage v-else :theme="theme" @set-theme="setTheme" @navigate="navigate" />
      </template>
      <template v-else-if="page === 'device' || page === 'room'">
        <CallHeader :room-return="roomReturn" @leave="leaveCall" />
        <DevicePage v-if="page === 'device'" :selected="selected" @navigate="navigate" />
        <CallRoomPage v-else :selected="selected" @navigate="navigate" @leave="leaveCall" />
      </template>
      <AuthPage v-else v-model="authMode" @navigate="navigate" @notify="inform" />
    </main>

    <MobileNav v-if="!fullPage" :page="page" @navigate="navigate" />
    <AppToast v-if="notice" :notice="notice" @dismiss="notice = ''" />
  </div>
</template>
