<script setup>
import { onMounted, ref } from 'vue'
import Icon from '../components/Icon.vue'
defineProps({ people: { type: Array, required: true } })

const emit = defineEmits(['open-device'])
const heading = ref(null)

onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <section class="standard-page">
    <header class="page-heading">
      <div>
        <h1 ref="heading" tabindex="-1" class="calls-title">Cuộc gọi</h1>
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
            @click="emit('open-device', person.id)"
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
</template>
