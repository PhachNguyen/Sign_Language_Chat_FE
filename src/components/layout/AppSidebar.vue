<script setup>
import Icon from '../Icon.vue'
import { infoNav, nav } from '../../navigation'
import { initials } from '../../services/signhub'

defineProps({
  page: { type: String, required: true },
  unreadCount: { type: Number, required: true },
  user: Object,
})
const emit = defineEmits(['navigate'])
</script>

<template>
  <aside class="rail" aria-label="Điều hướng chính">
    <div class="rail-main">
      <button
        class="brand"
        type="button"
        aria-label="Signa, về tin nhắn"
        @click="emit('navigate', 'chat')"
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
          @click="emit('navigate', item.id)"
        >
          <Icon :name="item.icon" /><span>{{ item.label }}</span>
          <span v-if="item.id === 'chat' && unreadCount" class="nav-count">{{ unreadCount }}</span>
        </button>
        <p class="nav-caption nav-break">Công cụ</p>
        <button
          v-for="item in nav.slice(3)"
          :key="item.id"
          class="nav-link"
          type="button"
          :aria-current="page === item.id ? 'page' : undefined"
          @click="emit('navigate', item.id)"
        >
          <Icon :name="item.icon" /><span>{{ item.label }}</span>
        </button>
      </nav>
    </div>
    <div class="rail-bottom">
      <button
        v-for="item in infoNav"
        :key="item.id"
        class="nav-link"
        type="button"
        :aria-current="page === item.id ? 'page' : undefined"
        @click="emit('navigate', item.id)"
      >
        <Icon :name="item.icon" /><span>{{ item.label }}</span>
      </button>
      <button
        class="profile"
        type="button"
        aria-label="Cài đặt tài khoản"
        @click="emit('navigate', 'settings')"
      >
        <span class="avatar self">{{
          user ? initials(user.fullName || user.username || '') : 'S'
        }}</span>
        <span
          ><strong>{{ user ? user.fullName || user.username : 'Khách' }}</strong
          ><small>Tài khoản của tôi</small></span
        >
        <Icon name="chevron" :size="16" />
      </button>
    </div>
  </aside>
</template>
