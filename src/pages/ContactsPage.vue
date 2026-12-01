<script setup>
import { computed, ref } from 'vue'
import Icon from '../components/Icon.vue'
import { searchKey } from '../search'

const contactQuery = defineModel({ type: String, required: true })
const props = defineProps({
  people: { type: Array, required: true },
  invitations: Array,
  searchUsers: Function,
  updateFriend: Function,
})
const emit = defineEmits(['open-chat', 'open-device', 'notify'])
const searching = ref(false)
const directoryQuery = ref('')
const results = ref([])
const busy = ref(false)
const searched = ref(false)
const filteredContacts = computed(() =>
  props.people.filter((person) => searchKey(person.name).includes(searchKey(contactQuery.value))),
)

async function searchDirectory() {
  if (busy.value || directoryQuery.value.trim().length < 2) return
  busy.value = true
  try {
    results.value = await props.searchUsers(directoryQuery.value.trim())
    searched.value = true
  } catch (error) {
    if (error.name !== 'AbortError') emit('notify', error.message)
  } finally {
    busy.value = false
  }
}

async function act(action, id) {
  if (busy.value) return
  busy.value = true
  try {
    await props.updateFriend(action, id)
    if (action === 'request') {
      results.value = results.value.filter((person) => person.id !== id)
      emit('notify', 'Đã gửi lời mời kết bạn.')
    }
  } catch (error) {
    if (error.name !== 'AbortError') emit('notify', error.message)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="standard-page">
    <header class="page-heading">
      <div>
        <h1>Bạn bè</h1>
        <p>Tìm người bạn muốn nhắn tin hoặc gọi video.</p>
      </div>
      <button
        class="primary-button"
        type="button"
        @click="
          searchUsers
            ? (searching = !searching)
            : emit('notify', 'Đăng nhập SignHub để thêm bạn bè.')
        "
      >
        <Icon name="user-plus" /> Thêm bạn
      </button>
    </header>
    <section v-if="searching && searchUsers" class="content-card directory-card">
      <h2>Tìm người dùng SignHub</h2>
      <form class="directory-header" @submit.prevent="searchDirectory">
        <label class="search-box"
          ><span class="sr-only">Tên hoặc email</span
          ><input v-model="directoryQuery" type="search" placeholder="Tên hoặc email"
        /></label>
        <button
          class="outline-button"
          type="submit"
          :disabled="busy || directoryQuery.trim().length < 2"
        >
          Tìm kiếm
        </button>
      </form>
      <div v-for="person in results" :key="person.id" class="person-row">
        <strong class="person-name">{{ person.name }}</strong>
        <button
          class="outline-button"
          type="button"
          :disabled="busy || people.some((friend) => friend.id === person.id)"
          @click="act('request', person.id)"
        >
          Gửi lời mời
        </button>
      </div>
      <p v-if="searched && !results.length" class="feedback">Không có kết quả để hiển thị.</p>
    </section>
    <section v-if="searchUsers && invitations?.length" class="content-card directory-card">
      <h2>Lời mời kết bạn</h2>
      <div v-for="person in invitations" :key="person.id" class="person-row">
        <strong class="person-name">{{ person.name }}</strong>
        <button
          type="button"
          class="outline-button"
          :disabled="busy"
          @click="act('accept', person.id)"
        >
          Chấp nhận
        </button>
        <button
          type="button"
          class="text-button"
          :disabled="busy"
          @click="act('reject', person.id)"
        >
          Từ chối
        </button>
      </div>
    </section>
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
          @click="emit('open-chat', person.id)"
        >
          <Icon name="message" /><span>Nhắn tin</span>
        </button>
        <button
          class="icon-button"
          type="button"
          :aria-label="'Gọi video cho ' + person.name"
          @click="emit('open-device', person.id)"
        >
          <Icon name="video" />
        </button>
      </div>
      <p v-if="!filteredContacts.length" class="list-empty">
        Không tìm thấy bạn bè khớp với từ khóa.
      </p>
    </section>
  </section>
</template>
