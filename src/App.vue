<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icon from './components/Icon.vue'
import MediaPreview from './components/MediaPreview.vue'
import CaptionEditor from './components/CaptionEditor.vue'
import { chats } from './conversations'

const nav = [
  { id: 'chat', label: 'Tin nhắn', icon: 'message' },
  { id: 'contacts', label: 'Bạn bè', icon: 'users' },
  { id: 'calls', label: 'Cuộc gọi', icon: 'phone' },
  { id: 'practice', label: 'Thực hành ký hiệu', short: 'Thực hành', icon: 'scan' },
  { id: 'settings', label: 'Cài đặt', icon: 'settings' },
]

const topics = [
  {
    title: 'Đặt camera để tay và mặt cùng xuất hiện',
    text: 'Đặt camera ngang tầm mắt. Lùi đủ xa để thấy đầu, vai và hai tay trong suốt lúc ra ký hiệu. Dùng ánh sáng từ phía trước để người xem nhìn rõ bàn tay và nét mặt.',
  },
  {
    title: 'Xem lại phụ đề trước khi chia sẻ',
    text: 'Trong trang Thực hành ký hiệu, chọn một kết quả mẫu, sửa lại câu trong ô soạn thảo rồi thêm vào vùng phụ đề. Trong phòng gọi mẫu, bạn cũng có thể nhập phụ đề thủ công.',
  },
  {
    title: 'Camera và micro được dùng thế nào?',
    text: 'Signa chỉ mở từng thiết bị khi bạn nhấn bật và cấp quyền cho trình duyệt. Hình ảnh xem trước được hiển thị tại chỗ, micro không phát lại âm thanh. Khi rời màn hình, ứng dụng tắt các thiết bị đang mở.',
  },
  {
    title: 'Bản trải nghiệm hỗ trợ những gì?',
    text: 'Bạn có thể gửi tin nhắn mẫu, thử camera và micro, soạn phụ đề và xem giao diện xác thực. Kết nối cuộc gọi, đồng bộ tin nhắn và nhận diện ký hiệu trực tiếp cần dịch vụ backend và mô hình AI.',
  },
]

const people = chats.filter((chat) => !chat.group)
const page = ref('chat')
const selectedId = ref(chats[0].id)
const selected = computed(() => chats.find((chat) => chat.id === selectedId.value))
const query = ref('')
const contactQuery = ref('')
const filter = ref('all')
const drafts = ref({})
const draft = computed({
  get: () => drafts.value[selectedId.value] ?? '',
  set: (value) => (drafts.value[selectedId.value] = value),
})
const sent = ref({})
const read = ref({})
const mobileOpen = ref(false)
const detailsOpen = ref(false)
const messageList = ref(null)
const dialog = ref(null)
const notice = ref('')
const caption = ref('')
const showCaptions = ref(true)
const roomReturn = ref('chat')
const authMode = ref('login')
const auth = ref({ name: '', email: '', password: '', confirm: '' })
const authError = ref('')
const theme = ref('light')
const systemTheme = matchMedia('(prefers-color-scheme: dark)')

const fullPage = computed(() => ['device', 'room', 'auth'].includes(page.value))
const messages = computed(() => [
  ...selected.value.messages,
  ...(sent.value[selectedId.value] ?? []),
])
const unread = (chat) => (read.value[chat.id] ? 0 : (chat.unread ?? 0))
const unreadCount = computed(() => chats.reduce((total, chat) => total + unread(chat), 0))
const searchKey = (text) =>
  text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim()
const filtered = computed(() =>
  chats.filter(
    (chat) =>
      searchKey(chat.name).includes(searchKey(query.value)) &&
      (filter.value === 'all' || unread(chat)),
  ),
)
const filteredContacts = computed(() =>
  people.filter((person) => searchKey(person.name).includes(searchKey(contactQuery.value))),
)
const lastMessage = (chat) => sent.value[chat.id]?.at(-1)
const sampleDay = computed(() => selected.value.day ?? 'Hôm nay')

function applyTheme() {
  document.documentElement.dataset.theme =
    theme.value === 'dark' || (theme.value === 'system' && systemTheme.matches) ? 'dark' : 'light'
}

function setTheme(value) {
  theme.value = value
  applyTheme()
  try {
    localStorage.setItem('signa-theme', value)
  } catch {
    // The selection still applies when browser storage is blocked.
  }
}

try {
  const savedTheme = localStorage.getItem('signa-theme')
  if (['light', 'dark', 'system'].includes(savedTheme)) theme.value = savedTheme
} catch {
  // Use the default appearance when browser storage is blocked.
}
applyTheme()
systemTheme.addEventListener('change', applyTheme)

function navigate(id) {
  if (id === 'practice' || id === 'room') {
    caption.value = ''
    showCaptions.value = true
  }
  if (page.value === 'auth') {
    auth.value = { name: '', email: '', password: '', confirm: '' }
    authError.value = ''
  }
  page.value = id
  mobileOpen.value = false
  detailsOpen.value = false
}

function openChat(id) {
  navigate('chat')
  selectedId.value = id
  read.value[id] = true
  mobileOpen.value = true
  dialog.value?.close()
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

function send() {
  const text = draft.value.trim()
  if (!text) return
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(
    new Date(),
  )
  const id = selectedId.value
  sent.value[id] = [...(sent.value[id] ?? []), { text, time, own: true, local: true }]
  draft.value = ''
}

function onDraftKeydown(event) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  send()
}

function addCaption(text) {
  caption.value = text
  showCaptions.value = true
}

function submitAuth() {
  const { name, email, password, confirm } = auth.value
  authError.value = ''
  if (authMode.value === 'register' && !name.trim()) authError.value = 'Vui lòng nhập họ và tên.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    authError.value = 'Vui lòng nhập email hợp lệ.'
  else if (password.length < 8) authError.value = 'Mật khẩu cần ít nhất 8 ký tự.'
  else if (authMode.value === 'register' && password !== confirm)
    authError.value = 'Mật khẩu xác nhận chưa khớp.'
  else inform('Biểu mẫu hợp lệ. Đây là bản xem trước, thông tin chưa được gửi đi.')
}

function switchAuth() {
  authMode.value = authMode.value === 'login' ? 'register' : 'login'
  authError.value = ''
  auth.value.password = ''
  auth.value.confirm = ''
}

watch([selectedId, () => messages.value.length], async ([id], previous) => {
  await nextTick()
  if (messageList.value)
    messageList.value.scrollTop = previous?.[0] === id ? messageList.value.scrollHeight : 0
})
onBeforeUnmount(() => {
  clearTimeout(noticeTimer)
  systemTheme.removeEventListener('change', applyTheme)
})
</script>

<template>
  <div :class="['app-shell', { 'full-screen': fullPage }]">
    <aside v-if="!fullPage" class="rail" aria-label="Điều hướng chính">
      <div class="rail-main">
        <button
          class="brand"
          type="button"
          aria-label="Signa, về tin nhắn"
          @click="navigate('chat')"
        >
          <span class="brand-mark"><Icon name="sign" :size="22" /></span>
          <span>signa<span class="brand-dot">.</span></span>
        </button>
        <nav class="rail-links" aria-label="Không gian Signa">
          <p class="nav-caption">Không gian</p>
          <button
            v-for="item in nav.slice(0, 3)"
            :key="item.id"
            class="nav-link"
            type="button"
            :aria-current="page === item.id ? 'page' : undefined"
            @click="navigate(item.id)"
          >
            <Icon :name="item.icon" /><span>{{ item.label }}</span>
            <span v-if="item.id === 'chat' && unreadCount" class="nav-count">{{
              unreadCount
            }}</span>
          </button>
          <p class="nav-caption nav-break">Công cụ</p>
          <button
            v-for="item in nav.slice(3)"
            :key="item.id"
            class="nav-link"
            type="button"
            :aria-current="page === item.id ? 'page' : undefined"
            @click="navigate(item.id)"
          >
            <Icon :name="item.icon" /><span>{{ item.label }}</span>
          </button>
        </nav>
      </div>
      <div class="rail-bottom">
        <button
          class="nav-link"
          type="button"
          :aria-current="page === 'guide' ? 'page' : undefined"
          @click="navigate('guide')"
        >
          <Icon name="book" /><span>Hướng dẫn</span>
        </button>
        <button
          class="profile"
          type="button"
          aria-label="Cài đặt tài khoản của Bảo Ngọc"
          @click="navigate('settings')"
        >
          <span class="avatar self">BN</span>
          <span><strong>Bảo Ngọc</strong><small>Tài khoản của tôi</small></span>
          <Icon name="chevron" :size="16" />
        </button>
      </div>
    </aside>

    <main class="workspace" :class="{ 'mobile-open': mobileOpen && page === 'chat' }">
      <template v-if="!fullPage">
        <header class="workspace-bar">
          <div class="workspace-title">
            <Icon :name="nav.find((item) => item.id === page)?.icon ?? 'book'" /><span>{{
              nav.find((item) => item.id === page)?.label ?? 'Hướng dẫn'
            }}</span>
          </div>
          <button
            class="workspace-brand brand"
            type="button"
            aria-label="Signa, về tin nhắn"
            @click="navigate('chat')"
          >
            <span class="brand-mark"><Icon name="sign" :size="20" /></span
            ><span>signa<span class="brand-dot">.</span></span>
          </button>
          <span class="demo-label"><i></i> Bản trải nghiệm</span>
        </header>

        <div v-if="page === 'chat'" class="chat-layout">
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
                @click="dialog?.showModal()"
              >
                <Icon name="plus" />
              </button>
            </header>
            <label class="search-box"
              ><Icon name="search" /><span class="sr-only">Tìm hội thoại</span
              ><input v-model="query" type="search" placeholder="Tìm hội thoại"
            /></label>
            <div class="filters" role="group" aria-label="Lọc hội thoại">
              <button type="button" :aria-pressed="filter === 'all'" @click="filter = 'all'">
                Tất cả
              </button>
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
                @click="openChat(chat.id)"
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
              @click="navigate('practice')"
            >
              <Icon name="scan" /> Thực hành ký hiệu <Icon name="arrow" />
            </button>
          </section>

          <section class="conversation" aria-label="Nội dung hội thoại">
            <header class="conversation-head">
              <button
                class="mobile-back icon-button"
                type="button"
                aria-label="Quay lại danh sách"
                @click="mobileOpen = false"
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
                    ? '8 thành viên'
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
                  @click="openDevice(selected.id)"
                >
                  <Icon name="video" /><span>Gọi video</span>
                </button>
                <button
                  class="icon-button"
                  type="button"
                  :aria-label="detailsOpen ? 'Đóng thông tin hội thoại' : 'Xem thông tin hội thoại'"
                  :aria-expanded="detailsOpen"
                  @click="detailsOpen = !detailsOpen"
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
              <div class="day-divider">
                <span>{{ sampleDay }}</span>
              </div>
              <template v-for="(message, index) in messages" :key="index">
                <div v-if="selected.day && index === selected.messages.length" class="day-divider">
                  <span>Hôm nay</span>
                </div>
                <div class="message-row" :class="{ own: message.own }">
                  <span v-if="!message.own" :class="['avatar', 'message-avatar', selected.tone]">{{
                    message.sender?.[0] ?? selected.initials
                  }}</span>
                  <div class="message-content">
                    <span v-if="message.sender" class="sender">{{ message.sender }}</span>
                    <div class="bubble">{{ message.text }}</div>
                    <time
                      >{{ message.time
                      }}<template v-if="message.local"> · Tin nhắn mẫu</template></time
                    >
                  </div>
                </div>
              </template>
            </div>
            <form class="composer-area" @submit.prevent="send">
              <div class="composer">
                <button
                  type="button"
                  class="icon-button"
                  aria-label="Thêm tệp"
                  @click="inform('Tệp đính kèm sẽ khả dụng khi có dịch vụ chat.')"
                >
                  <Icon name="paperclip" />
                </button>
                <label for="draft" class="sr-only">Nhập tin nhắn mẫu</label>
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
                  :disabled="!draft.trim()"
                  aria-label="Gửi tin nhắn mẫu"
                  title="Gửi tin nhắn mẫu"
                >
                  <Icon name="send" />
                </button>
              </div>
              <p class="composer-tip">
                <Icon name="lock" :size="14" /> Tin nhắn mẫu chỉ hiển thị trong phiên này
              </p>
            </form>
          </section>

          <aside v-if="detailsOpen" class="context-panel details" aria-label="Thông tin hội thoại">
            <header>
              <h2>Thông tin hội thoại</h2>
              <button
                type="button"
                class="icon-button"
                aria-label="Đóng thông tin"
                @click="detailsOpen = false"
              >
                <Icon name="x" />
              </button>
            </header>
            <div class="detail-profile">
              <span :class="['avatar', selected.tone]">{{ selected.initials }}</span>
              <h3>{{ selected.name }}</h3>
              <p>
                {{
                  selected.group
                    ? '8 thành viên'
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
              @click="openDevice(selected.id)"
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
              @click="navigate('practice')"
            >
              <Icon name="scan" /> Thử phụ đề ký hiệu <Icon name="arrow" />
            </button>
            <div class="context-guide">
              <Icon name="book" />
              <div>
                <strong>Chuẩn bị trước khi gọi</strong>
                <p>Đặt camera ngang tầm mắt để thấy rõ tay và khuôn mặt.</p>
                <button class="text-button" type="button" @click="navigate('guide')">
                  Xem hướng dẫn <Icon name="arrow" :size="16" />
                </button>
              </div>
            </div>
          </aside>
        </div>

        <section v-else-if="page === 'practice'" class="standard-page">
          <header class="page-heading">
            <div>
              <h1>Thực hành ký hiệu</h1>
              <p>Kiểm tra khung hình và làm quen với cách duyệt phụ đề.</p>
            </div>
            <button type="button" class="outline-button" @click="navigate('guide')">
              <Icon name="book" /> Hướng dẫn
            </button>
          </header>
          <div class="practice-grid">
            <div class="content-card media-card">
              <div class="section-heading">
                <span class="section-icon"><Icon name="video" /></span>
                <div>
                  <h2>Khung hình của bạn</h2>
                  <p>Giữ khuôn mặt, vai và hai tay trong khung.</p>
                </div>
              </div>
              <MediaPreview />
            </div>
            <div class="practice-side">
              <CaptionEditor practice @add="addCaption" />
              <section class="content-card caption-output" aria-labelledby="practice-caption">
                <h2 id="practice-caption"><Icon name="captions" /> Phụ đề xem trước</h2>
                <p aria-live="polite" :class="{ 'has-caption': caption }">
                  {{ caption || 'Phụ đề bạn thêm sẽ hiển thị tại đây.' }}
                </p>
              </section>
            </div>
          </div>
          <p class="feedback">
            <Icon name="info" /> Phụ đề dùng dữ liệu mẫu. Nhận diện từ camera chưa được kết nối.
          </p>
        </section>

        <section v-else-if="page === 'contacts'" class="standard-page">
          <header class="page-heading">
            <div>
              <h1>Bạn bè</h1>
              <p>Tìm người bạn muốn nhắn tin hoặc gọi video.</p>
            </div>
            <button
              class="primary-button"
              type="button"
              @click="inform('Thêm bạn bè sẽ khả dụng khi có dịch vụ tài khoản.')"
            >
              <Icon name="user-plus" /> Thêm bạn
            </button>
          </header>
          <section class="content-card directory-card" aria-label="Danh sách bạn bè">
            <div class="directory-header">
              <h2>{{ filteredContacts.length }} người bạn</h2>
              <label class="search-box"
                ><Icon name="search" /><span class="sr-only">Tìm bạn bè</span
                ><input v-model="contactQuery" type="search" placeholder="Tìm bạn bè"
              /></label>
            </div>
            <div v-for="person in filteredContacts" :key="person.id" class="person-row">
              <span class="avatar-holder"
                ><span :class="['avatar', person.tone]">{{ person.initials }}</span
                ><i v-if="person.online" class="online-dot"></i
              ></span>
              <div class="person-name">
                <strong>{{ person.name }}</strong
                ><small>{{ person.online ? 'Đang hoạt động' : 'Không hoạt động' }}</small>
              </div>
              <button
                class="outline-button person-message"
                type="button"
                :aria-label="'Nhắn tin cho ' + person.name"
                @click="openChat(person.id)"
              >
                <Icon name="message" /><span>Nhắn tin</span>
              </button>
              <button
                class="icon-button"
                type="button"
                :aria-label="'Gọi video cho ' + person.name"
                @click="openDevice(person.id)"
              >
                <Icon name="video" />
              </button>
            </div>
            <p v-if="!filteredContacts.length" class="list-empty">
              Không tìm thấy bạn bè khớp với từ khóa.
            </p>
          </section>
        </section>

        <section v-else-if="page === 'calls'" class="standard-page">
          <header class="page-heading">
            <div>
              <h1>Cuộc gọi</h1>
              <p>Chọn một người để mở bản xem trước phòng gọi.</p>
            </div>
          </header>
          <div class="practice-grid">
            <section class="content-card directory-card">
              <div class="directory-header"><h2>Gọi video</h2></div>
              <div v-for="person in people" :key="person.id" class="person-row">
                <span :class="['avatar', person.tone]">{{ person.initials }}</span
                ><strong class="person-name">{{ person.name }}</strong
                ><button
                  class="outline-button person-message"
                  type="button"
                  :aria-label="'Mở phòng gọi với ' + person.name"
                  @click="openDevice(person.id)"
                >
                  <Icon name="video" /><span>Gọi video</span>
                </button>
              </div>
            </section>
            <section class="content-card empty-card">
              <span class="section-icon"><Icon name="phone" /></span>
              <h2>Lịch sử cuộc gọi</h2>
              <p>Cuộc gọi đã kết nối sẽ xuất hiện ở đây khi dịch vụ gọi video được tích hợp.</p>
            </section>
          </div>
        </section>

        <section v-else-if="page === 'guide'" class="standard-page">
          <header class="page-heading">
            <div>
              <h1>Hướng dẫn sử dụng</h1>
              <p>Chuẩn bị khung hình, kiểm tra thiết bị và thử phụ đề.</p>
            </div>
            <button type="button" class="primary-button" @click="navigate('practice')">
              <Icon name="scan" /> Mở trang thực hành
            </button>
          </header>
          <div class="guide-grid">
            <div class="content-card guide-list">
              <details v-for="topic in topics" :key="topic.title">
                <summary>{{ topic.title }}<Icon name="chevron" /></summary>
                <p>{{ topic.text }}</p>
              </details>
            </div>
            <div class="content-card guide-photo">
              <div class="demo-photo">
                <img
                  src="/signa-camera.webp"
                  alt="Ví dụ chọn khung hình thấy rõ tay và khuôn mặt"
                  width="768"
                  height="768"
                />
                <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
              </div>
              <p><Icon name="check" /> Giữ tay và mặt trong cùng khung hình</p>
            </div>
          </div>
        </section>

        <section v-else class="standard-page">
          <header class="page-heading">
            <div>
              <h1>Cài đặt</h1>
              <p>Quản lý giao diện và xem thông tin tài khoản mẫu.</p>
            </div>
          </header>
          <div class="settings-grid">
            <section class="content-card">
              <div class="section-heading">
                <span class="section-icon"><Icon name="sun" /></span>
                <div>
                  <h2>Hiển thị</h2>
                  <p>Chọn chế độ màu cho Signa.</p>
                </div>
              </div>
              <fieldset class="theme-options">
                <legend>Chế độ hiển thị</legend>
                <label
                  v-for="option in [
                    { value: 'light', label: 'Sáng', icon: 'sun' },
                    { value: 'dark', label: 'Tối', icon: 'moon' },
                    { value: 'system', label: 'Theo thiết bị', icon: 'monitor' },
                  ]"
                  :key="option.value"
                  :class="{ active: theme === option.value }"
                  ><input
                    type="radio"
                    name="theme"
                    :value="option.value"
                    :checked="theme === option.value"
                    @change="setTheme(option.value)"
                  /><Icon :name="option.icon" />{{ option.label }}</label
                >
              </fieldset>
            </section>
            <section class="content-card">
              <div class="section-heading">
                <span class="section-icon"><Icon name="user" /></span>
                <div>
                  <h2>Tài khoản</h2>
                  <p>Hồ sơ minh họa trong bản trải nghiệm.</p>
                </div>
              </div>
              <div class="settings-profile">
                <span class="avatar self">BN</span><strong>Bảo Ngọc</strong>
              </div>
              <button type="button" class="outline-button" @click="navigate('auth')">
                Xem đăng nhập <Icon name="arrow" />
              </button>
            </section>
            <section class="content-card">
              <div class="section-heading">
                <span class="section-icon"><Icon name="lock" /></span>
                <div>
                  <h2>Thiết bị và quyền riêng tư</h2>
                  <p>Camera và micro chỉ mở sau khi bạn cấp quyền.</p>
                </div>
              </div>
              <button class="outline-button" type="button" @click="navigate('practice')">
                Kiểm tra thiết bị <Icon name="arrow" />
              </button>
            </section>
            <section class="content-card">
              <div class="section-heading">
                <span class="section-icon"><Icon name="book" /></span>
                <div>
                  <h2>Trợ giúp</h2>
                  <p>Đọc cách đặt camera và sử dụng phụ đề.</p>
                </div>
              </div>
              <button class="outline-button" type="button" @click="navigate('guide')">
                Mở hướng dẫn <Icon name="arrow" />
              </button>
            </section>
          </div>
        </section>
      </template>

      <template v-else-if="page === 'device' || page === 'room'">
        <header class="workspace-bar call-bar">
          <button type="button" class="text-button" @click="leaveCall">
            <Icon name="back" />
            {{
              roomReturn === 'contacts'
                ? 'Về bạn bè'
                : roomReturn === 'calls'
                  ? 'Về cuộc gọi'
                  : 'Về hội thoại'
            }}
          </button>
          <span class="demo-label"><i></i> Phòng gọi mẫu</span>
        </header>
        <section v-if="page === 'device'" class="standard-page device-page">
          <header class="page-heading">
            <div>
              <h1>Trước khi gọi</h1>
              <p>Kiểm tra thiết bị trước khi mở phòng với {{ selected.name }}.</p>
            </div>
          </header>
          <div class="practice-grid">
            <div class="content-card media-card"><MediaPreview /></div>
            <div class="content-card device-steps">
              <div class="section-heading">
                <span class="section-icon"><Icon name="scan" /></span>
                <div>
                  <h2>Kiểm tra khung hình</h2>
                  <p>Chuẩn bị để người xem thấy rõ ký hiệu.</p>
                </div>
              </div>
              <ul>
                <li><Icon name="check" /> Đặt camera ngang tầm mắt</li>
                <li><Icon name="check" /> Giữ khuôn mặt và hai tay trong khung</li>
                <li><Icon name="check" /> Để ánh sáng chiếu từ phía trước</li>
              </ul>
              <p class="feedback"><Icon name="lock" /> Thiết bị sẽ tắt khi bạn chuyển màn hình.</p>
              <button type="button" class="primary-button" @click="navigate('room')">
                Mở phòng xem trước <Icon name="arrow" />
              </button>
            </div>
          </div>
        </section>
        <section v-else class="standard-page room-page">
          <header class="page-heading">
            <div>
              <h1>Cuộc gọi với {{ selected.name }}</h1>
              <p>Phòng xem trước · Chưa kết nối người tham gia</p>
            </div>
            <button type="button" class="outline-button danger-button" @click="leaveCall">
              <Icon name="phone" /> Đóng phòng
            </button>
          </header>
          <div class="room-grid">
            <div class="room-stage">
              <div class="remote-stage camera-stage">
                <span class="stage-label"><i></i> {{ selected.name }}</span>
                <div class="stage-empty">
                  <span :class="['avatar', selected.tone]">{{ selected.initials }}</span
                  ><span>Chưa có video từ người tham gia</span>
                </div>
              </div>
              <MediaPreview compact />
              <section class="content-card caption-output">
                <div class="caption-heading">
                  <h2><Icon name="captions" /> Phụ đề phòng gọi</h2>
                  <button
                    type="button"
                    class="text-button"
                    :aria-pressed="showCaptions"
                    @click="showCaptions = !showCaptions"
                  >
                    {{ showCaptions ? 'Ẩn phụ đề' : 'Hiện phụ đề' }}
                  </button>
                </div>
                <p v-if="showCaptions" aria-live="polite" :class="{ 'has-caption': caption }">
                  {{ caption || 'Phụ đề hiển thị ở đây, bên dưới video.' }}
                </p>
              </section>
            </div>
            <div class="practice-side">
              <CaptionEditor @add="addCaption" />
              <section class="content-card">
                <div class="section-heading">
                  <span class="section-icon"><Icon name="scan" /></span>
                  <div>
                    <h2>Nhận diện ký hiệu</h2>
                    <p>
                      Chưa kết nối mô hình AI. Bạn có thể thử quy trình duyệt kết quả mẫu trên trang
                      thực hành.
                    </p>
                  </div>
                </div>
                <button type="button" class="outline-button" @click="navigate('practice')">
                  Thử kết quả mẫu <Icon name="arrow" />
                </button>
              </section>
            </div>
          </div>
        </section>
      </template>

      <section v-else class="auth-page">
        <div class="auth-visual">
          <button
            class="brand"
            type="button"
            aria-label="Signa, về tin nhắn"
            @click="navigate('chat')"
          >
            <span class="brand-mark"><Icon name="sign" :size="22" /></span
            ><span>signa<span class="brand-dot">.</span></span>
          </button>
          <div>
            <h1>Trò chuyện bằng ngôn ngữ ký hiệu</h1>
            <p>Gọi video với khung hình cho tay và khuôn mặt, cùng vùng phụ đề riêng.</p>
          </div>
          <div class="demo-photo">
            <img
              src="/signa-camera.webp"
              alt="Khung hình minh họa cho cuộc gọi ký hiệu"
              width="768"
              height="768"
            />
            <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          </div>
        </div>
        <div class="auth-form-side">
          <button class="text-button auth-back" type="button" @click="navigate('settings')">
            <Icon name="back" /> Về cài đặt
          </button>
          <div class="auth-form">
            <h2>{{ authMode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản' }}</h2>
            <p>Bản xem trước biểu mẫu Signa</p>
            <form novalidate @submit.prevent="submitAuth">
              <label v-if="authMode === 'register'"
                >Họ và tên<input v-model="auth.name" type="text" autocomplete="name"
              /></label>
              <label
                >Email<input
                  v-model.trim="auth.email"
                  type="email"
                  autocomplete="email"
                  placeholder="ten@email.com"
              /></label>
              <label
                >Mật khẩu<input
                  v-model="auth.password"
                  type="password"
                  :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'"
                  placeholder="Ít nhất 8 ký tự"
              /></label>
              <label v-if="authMode === 'register'"
                >Xác nhận mật khẩu<input
                  v-model="auth.confirm"
                  type="password"
                  autocomplete="new-password"
              /></label>
              <p v-if="authError" class="feedback error" role="alert">{{ authError }}</p>
              <button type="submit" class="primary-button">
                {{ authMode === 'login' ? 'Đăng nhập' : 'Đăng ký' }} <Icon name="arrow" />
              </button>
            </form>
            <p class="auth-switch">
              {{ authMode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?' }}
              <button class="text-button" type="button" @click="switchAuth">
                {{ authMode === 'login' ? 'Đăng ký' : 'Đăng nhập' }}
              </button>
            </p>
          </div>
        </div>
      </section>
    </main>

    <nav v-if="!fullPage" class="mobile-nav" aria-label="Điều hướng trên điện thoại">
      <button
        v-for="item in nav"
        :key="item.id"
        type="button"
        :aria-current="page === item.id ? 'page' : undefined"
        @click="navigate(item.id)"
      >
        <Icon :name="item.icon" /><span>{{ item.short ?? item.label }}</span>
      </button>
    </nav>

    <dialog ref="dialog" class="dialog" aria-labelledby="new-title" @click.self="dialog.close()">
      <div class="dialog-inner">
        <div class="directory-header">
          <h2 id="new-title">Cuộc trò chuyện mới</h2>
          <button
            class="icon-button"
            type="button"
            aria-label="Đóng"
            autofocus
            @click="dialog.close()"
          >
            <Icon name="x" />
          </button>
        </div>
        <p>Chọn một người bạn để mở hội thoại.</p>
        <button
          v-for="person in people"
          :key="person.id"
          type="button"
          class="dialog-person"
          @click="openChat(person.id)"
        >
          <span :class="['avatar', person.tone]">{{ person.initials }}</span
          ><strong>{{ person.name }}</strong
          ><Icon name="arrow" />
        </button>
      </div>
    </dialog>
    <div v-if="notice" class="toast" role="status">
      <Icon name="info" /><span>{{ notice }}</span
      ><button type="button" class="icon-button" aria-label="Đóng thông báo" @click="notice = ''">
        <Icon name="x" />
      </button>
    </div>
  </div>
</template>
