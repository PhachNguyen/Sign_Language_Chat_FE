<script setup>
import { computed, ref } from 'vue'
import Icon from './components/Icon.vue'

const chats = [
  { id: 1, name: 'Minh Anh', initials: 'MA', tone: 'rose', online: true, time: '10:42', unread: 2, preview: 'Mình đã xem tài liệu rồi, cảm ơn bạn!', messages: [
    { text: 'Chào bạn! Hôm nay chúng ta luyện tập ký hiệu nhé 👋', time: '09:41' },
    { text: 'Tuyệt quá! Mình đang học thêm các ký hiệu giao tiếp hằng ngày.', time: '09:43', own: true },
    { text: 'Mình vừa gửi cho bạn tài liệu về các ký hiệu cơ bản. Bạn xem thử nha!', time: '10:20' },
    { text: 'Cảm ơn Minh Anh! Tài liệu rất dễ hiểu 💜', time: '10:35', own: true },
    { text: 'Mình đã xem tài liệu rồi, cảm ơn bạn!', time: '10:42' },
  ] },
  { id: 2, name: 'Nhóm học ký hiệu', initials: 'NH', tone: 'violet', group: true, time: '09:18', preview: 'Tuấn: Hẹn mọi người tối nay nhé!', messages: [
    { text: 'Tối nay chúng mình cùng luyện tập nhé?', time: '08:54', sender: 'Lan' },
    { text: 'Mình tham gia được!', time: '09:02', own: true },
    { text: 'Hẹn mọi người tối nay nhé!', time: '09:18', sender: 'Tuấn' },
  ] },
  { id: 3, name: 'Hoàng Nam', initials: 'HN', tone: 'blue', online: true, time: 'Hôm qua', preview: 'Hẹn gặp lại bạn vào buổi học sau.', messages: [{ text: 'Hẹn gặp lại bạn vào buổi học sau.', time: '18:30' }] },
  { id: 4, name: 'Thảo Linh', initials: 'TL', tone: 'mint', time: 'Thứ 5', preview: 'Cảm ơn bạn đã hướng dẫn mình 🌷', messages: [{ text: 'Cảm ơn bạn đã hướng dẫn mình 🌷', time: '15:07' }] },
  { id: 5, name: 'Gia Bảo', initials: 'GB', tone: 'amber', time: 'Thứ 4', preview: 'Bạn có rảnh để gọi video không?', messages: [{ text: 'Bạn có rảnh để gọi video không?', time: '11:16' }] },
]
const nav = [
  { id: 'chat', label: 'Tin nhắn', icon: 'message' },
  { id: 'contacts', label: 'Bạn bè', icon: 'users' },
  { id: 'calls', label: 'Cuộc gọi', icon: 'phone' },
  { id: 'settings', label: 'Cài đặt', icon: 'settings' },
]
const page = ref('chat')
const selectedId = ref(1)
const query = ref('')
const filter = ref('all')
const draft = ref('')
const mobileOpen = ref(false)
const detailsOpen = ref(false)
const modal = ref('')
const notice = ref('')
const theme = ref(localStorage.getItem('signa-theme') || 'light')
const selected = computed(() => chats.find(c => c.id === selectedId.value) || chats[0])
const filtered = computed(() => chats.filter(c => c.name.toLocaleLowerCase('vi').includes(query.value.toLocaleLowerCase('vi')) && (filter.value === 'all' || c.unread)))
function setTheme(value) {
  theme.value = value
  localStorage.setItem('signa-theme', value)
  document.documentElement.dataset.theme = value === 'dark' || (value === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (theme.value === 'system') setTheme('system') })
setTheme(theme.value)
function navigate(id) { page.value = id; mobileOpen.value = false; detailsOpen.value = false }
function openChat(id) { selectedId.value = id; page.value = 'chat'; mobileOpen.value = true; detailsOpen.value = false; modal.value = '' }
let noticeTimer
function inform(message = 'Chức năng này sẽ khả dụng khi ứng dụng được kết nối với máy chủ.') {
  notice.value = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => notice.value = '', 5000)
}
function send() { if (draft.value.trim()) inform('Chưa gửi tin nhắn. Giao diện chưa kết nối dịch vụ chat; nội dung vẫn ở ô soạn thảo.') }
function onKeydown(event) { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); send() } }
</script>

<template>
  <div class="app-shell">
    <aside class="rail" aria-label="Điều hướng chính">
      <button class="brand" type="button" @click="navigate('chat')" aria-label="Signa, về tin nhắn"><span class="brand-symbol"><Icon name="sign" :size="26" /></span><span>signa<span class="brand-dot">.</span></span></button>
      <div class="rail-caption">KHÔNG GIAN CỦA BẠN</div>
      <nav class="rail-links" aria-label="Mục chính"><button v-for="item in nav" :key="item.id" type="button" :class="['nav-link', { active: page === item.id }]" :aria-current="page === item.id ? 'page' : undefined" @click="navigate(item.id)"><Icon :name="item.icon" :size="21" /><span>{{ item.label }}</span><b v-if="item.id === 'chat'" class="nav-badge">2</b></button></nav>
      <div class="rail-bottom"><div class="help-card"><span class="help-icon"><Icon name="sparkle" :size="21" /></span><strong>Giao tiếp dễ dàng hơn</strong><p>Không gian kết nối qua ngôn ngữ ký hiệu.</p><small>Bản xem trước giao diện <Icon name="arrow" :size="14" /></small></div><button class="rail-profile" type="button" @click="navigate('settings')"><span class="avatar self">BN</span><span><strong>Bảo Ngọc</strong><small>Tài khoản của tôi</small></span><Icon name="chevron" :size="16" /></button></div>
    </aside>

    <main :class="['workspace', { 'mobile-open': mobileOpen && page === 'chat' }]">
      <template v-if="page === 'chat'">
        <section class="chat-sidebar" aria-label="Danh sách hội thoại">
          <header class="sidebar-head"><div><span class="eyebrow">KHÔNG GIAN KẾT NỐI</span><h1>Tin nhắn <span class="heading-count">5</span></h1></div><button class="add-button" type="button" aria-label="Tạo cuộc trò chuyện" @click="modal = 'new'"><Icon name="plus" :size="21" /></button></header>
          <label class="search-box"><Icon name="search" :size="19" /><span class="sr-only">Tìm hội thoại</span><input v-model="query" type="search" placeholder="Tìm kiếm cuộc trò chuyện..." /><kbd v-if="!query">⌘ K</kbd></label>
          <div class="filters" role="group" aria-label="Lọc hội thoại"><button type="button" :class="{ selected: filter === 'all' }" @click="filter = 'all'">Tất cả</button><button type="button" :class="{ selected: filter === 'unread' }" @click="filter = 'unread'">Chưa đọc <span>2</span></button></div>
          <div class="list-caption">GẦN ĐÂY <Icon name="more" :size="19" /></div>
          <div class="chat-list"><button v-for="chat in filtered" :key="chat.id" type="button" :class="['chat-item', { selected: selectedId === chat.id }]" @click="openChat(chat.id)"><span class="avatar-holder"><span :class="['avatar', chat.tone]">{{ chat.initials }}</span><i v-if="chat.online" class="online-dot"></i></span><span class="item-copy"><span class="item-top"><strong>{{ chat.name }}</strong><time>{{ chat.time }}</time></span><span class="item-bottom"><span>{{ chat.preview }}</span><b v-if="chat.unread">{{ chat.unread }}</b></span></span></button><div v-if="!filtered.length" class="no-results"><Icon name="search" :size="28" /><strong>Không tìm thấy hội thoại</strong><p>Thử từ khóa khác hoặc chọn “Tất cả”.</p></div></div>
          <div class="sidebar-foot"><i class="offline-dot"></i> Giao diện mẫu · Chưa kết nối dịch vụ</div>
        </section>

        <section class="conversation" aria-label="Nội dung hội thoại">
          <header class="conversation-head"><button class="mobile-back icon-button" type="button" aria-label="Quay lại danh sách" @click="mobileOpen = false"><Icon name="back" :size="22" /></button><span class="avatar-holder"><span :class="['avatar', selected.tone, 'header-avatar']">{{ selected.initials }}</span><i v-if="selected.online" class="online-dot"></i></span><div class="head-person"><h2>{{ selected.name }}</h2><span v-if="selected.group">8 thành viên</span><span v-else-if="selected.online"><i class="online-text-dot"></i> Đang hoạt động</span><span v-else>Không hoạt động</span></div><div class="head-actions"><button v-if="!selected.group" class="video-button" type="button" @click="modal = 'device'"><Icon name="video" :size="20" /> <span>Gọi video</span></button><button class="icon-button" type="button" :aria-label="detailsOpen ? 'Đóng thông tin' : 'Xem thông tin'" :aria-pressed="detailsOpen" @click="detailsOpen = !detailsOpen"><Icon name="info" :size="21" /></button></div></header>
          <div class="message-scroll"><div class="conversation-intro"><span :class="['avatar', selected.tone]">{{ selected.initials }}</span><strong>{{ selected.name }}</strong><p>{{ selected.group ? 'Cuộc trò chuyện nhóm' : 'Hai bạn đã có thể trò chuyện cùng nhau.' }}</p></div><div class="day-divider"><span>Hôm nay</span></div><div v-for="(message, index) in selected.messages" :key="index" :class="['message-row', { own: message.own }]"><span v-if="!message.own" :class="['avatar', 'message-avatar', selected.tone]">{{ message.sender ? message.sender[0] : selected.initials }}</span><div class="message-content"><span v-if="message.sender" class="sender">{{ message.sender }}</span><div class="bubble">{{ message.text }}</div><time>{{ message.time }}</time></div></div><div class="message-disclaimer"><Icon name="lock" :size="14" /> Nội dung hội thoại chỉ là dữ liệu minh họa.</div></div>
          <div class="composer-area"><div class="preview-banner"><Icon name="sparkle" :size="17" /> Bạn đang xem bản thiết kế giao diện. Chưa có dịch vụ chat được kết nối.</div><div class="composer"><button type="button" class="attach-button" aria-label="Thêm tệp" @click="inform()"><Icon name="plus" :size="22" /></button><label for="draft" class="sr-only">Nhập tin nhắn</label><textarea id="draft" v-model="draft" rows="1" placeholder="Nhập tin nhắn của bạn..." @keydown="onKeydown"></textarea><button type="button" class="emoji-button" aria-label="Chọn biểu tượng cảm xúc" @click="inform()"><Icon name="smile" :size="21" /></button><button type="button" class="send-button" aria-label="Gửi tin nhắn" :disabled="!draft.trim()" @click="send"><Icon name="send" :size="20" /></button></div><p class="composer-tip">Nhấn <kbd>Enter</kbd> để gửi · <kbd>Shift + Enter</kbd> để xuống dòng</p></div>
        </section>
        <aside v-if="detailsOpen" class="details" aria-label="Thông tin hội thoại"><header><h3>Thông tin</h3><button type="button" class="icon-button" aria-label="Đóng thông tin" @click="detailsOpen = false"><Icon name="x" :size="20" /></button></header><span :class="['avatar', selected.tone, 'details-avatar']">{{ selected.initials }}</span><h3>{{ selected.name }}</h3><p>{{ selected.group ? '8 thành viên' : 'Kết nối qua ngôn ngữ ký hiệu' }}</p><div class="details-note"><Icon name="info" :size="19" /><span>Tùy chọn hội thoại sẽ có khi dịch vụ được kết nối.</span></div></aside>
      </template>

      <section v-else class="other-page"><div class="page-top"><span class="eyebrow">KHÔNG GIAN KẾT NỐI</span><span class="page-chip">BẢN XEM TRƯỚC</span></div><template v-if="page === 'contacts'"><div class="page-heading"><div><h1>Bạn bè</h1><p>Những người bạn đồng hành trong hành trình giao tiếp.</p></div><button type="button" class="primary-button" @click="inform()"><Icon name="user-plus" :size="19" /> Thêm bạn bè</button></div><div class="content-card"><div class="card-heading"><div><h2>Danh sách bạn bè</h2><p>4 người bạn</p></div><Icon name="users" :size="23" /></div><div v-for="person in chats.filter(c => !c.group)" :key="person.id" class="friend-row"><span :class="['avatar', person.tone]">{{ person.initials }}</span><div><strong>{{ person.name }}</strong><span>{{ person.online ? 'Đang hoạt động' : 'Không hoạt động' }}</span></div><button type="button" class="outline-button" @click="openChat(person.id)"><Icon name="message" :size="18" /> Nhắn tin</button></div></div></template><template v-else-if="page === 'calls'"><div class="page-heading"><div><h1>Cuộc gọi</h1><p>Lịch sử kết nối video của bạn sẽ xuất hiện tại đây.</p></div></div><div class="content-card empty-page"><span class="empty-icon"><Icon name="video" :size="36" /></span><h2>Chưa có lịch sử cuộc gọi</h2><p>Khi dịch vụ cuộc gọi được kết nối, các cuộc gọi của bạn sẽ hiển thị ở đây.</p><button type="button" class="outline-button" @click="openChat(1)">Về tin nhắn <Icon name="arrow" :size="18" /></button></div></template><template v-else><div class="page-heading"><div><h1>Cài đặt</h1><p>Điều chỉnh trải nghiệm theo cách bạn muốn.</p></div></div><div class="settings-grid"><div class="content-card"><div class="card-heading"><div><h2>Giao diện</h2><p>Chọn giao diện phù hợp với bạn</p></div><Icon name="sun" :size="23" /></div><fieldset class="theme-options"><legend>Chế độ hiển thị</legend><label v-for="option in [{ value: 'light', label: 'Sáng', icon: 'sun' }, { value: 'dark', label: 'Tối', icon: 'moon' }, { value: 'system', label: 'Theo thiết bị', icon: 'monitor' }]" :key="option.value" :class="{ active: theme === option.value }"><input type="radio" name="theme" :value="option.value" :checked="theme === option.value" @change="setTheme(option.value)" /><Icon :name="option.icon" :size="22" />{{ option.label }}</label></fieldset></div><div class="content-card"><div class="card-heading"><div><h2>Tài khoản</h2><p>Thông tin trong bản xem trước</p></div><Icon name="user" :size="23" /></div><div class="settings-user"><span class="avatar self">BN</span><div><strong>Bảo Ngọc</strong><span>Hồ sơ minh họa</span></div></div><p class="settings-note">Chỉnh sửa hồ sơ và quyền riêng tư sẽ khả dụng khi ứng dụng có xác thực người dùng.</p></div></div></template></section>
    </main>
    <nav class="mobile-nav" aria-label="Điều hướng trên điện thoại"><button v-for="item in nav" :key="item.id" type="button" :class="{ active: page === item.id }" @click="navigate(item.id)"><Icon :name="item.icon" :size="21" /><span>{{ item.label }}</span></button></nav>
    <div v-if="notice" class="toast" role="status"><Icon name="info" :size="20" /><span>{{ notice }}</span><button type="button" aria-label="Đóng thông báo" @click="notice = ''"><Icon name="x" :size="18" /></button></div>
    <div v-if="modal" class="backdrop" @click.self="modal = ''"><section class="dialog" role="dialog" aria-modal="true" :aria-labelledby="modal === 'device' ? 'device-title' : 'new-title'" @keydown.esc="modal = ''"><div class="dialog-top"><span class="dialog-icon"><Icon :name="modal === 'device' ? 'video' : 'message'" :size="25" /></span><button type="button" class="icon-button" aria-label="Đóng" @click="modal = ''"><Icon name="x" :size="21" /></button></div><template v-if="modal === 'device'"><h2 id="device-title">Trước khi gọi video</h2><p>Kiểm tra camera và micro để bạn có thể giao tiếp rõ ràng bằng ngôn ngữ ký hiệu.</p><div class="device-placeholder"><Icon name="video-off" :size="33" /><strong>Chưa có kết nối cuộc gọi</strong><span>Bản xem trước không truy cập camera hoặc micro.</span></div><div class="dialog-actions"><button type="button" class="outline-button" @click="modal = ''">Quay lại</button><button type="button" class="primary-button" @click="modal = ''; inform('Chưa thể bắt đầu cuộc gọi: dịch vụ video chưa được kết nối.')">Bắt đầu cuộc gọi</button></div></template><template v-else><h2 id="new-title">Cuộc trò chuyện mới</h2><p>Chọn một người bạn để mở hội thoại trong bản xem trước.</p><div class="dialog-list"><button v-for="person in chats.filter(c => !c.group)" :key="person.id" type="button" @click="openChat(person.id)"><span :class="['avatar', person.tone]">{{ person.initials }}</span><strong>{{ person.name }}</strong><Icon name="arrow" :size="17" /></button></div></template></section></div>
  </div>
</template>
