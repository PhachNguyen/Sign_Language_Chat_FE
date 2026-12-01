<script setup>
import { computed } from 'vue'
import Icon from '../components/Icon.vue'
import { people } from '../conversations'
import { searchKey } from '../search'

const contactQuery = defineModel({ type: String, required: true })
const emit = defineEmits(['open-chat', 'open-device', 'notify'])
const filteredContacts = computed(() =>
  people.filter((person) => searchKey(person.name).includes(searchKey(contactQuery.value))),
)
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
        @click="emit('notify', 'Thêm bạn bè sẽ khả dụng khi có dịch vụ tài khoản.')"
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
