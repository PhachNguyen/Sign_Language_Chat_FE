<script setup>
import Icon from '../Icon.vue'
import { computed } from 'vue'
import { infoNav, nav } from '../../navigation'

const props = defineProps({
  page: { type: String, required: true },
  live: Boolean,
  backendEnabled: Boolean,
})
const emit = defineEmits(['navigate'])
const currentNav = computed(() => [...nav, ...infoNav].find((item) => item.id === props.page))
</script>

<template>
  <header class="workspace-bar">
    <div class="workspace-title">
      <Icon :name="currentNav.icon" /><span>{{ currentNav.label }}</span>
    </div>
    <button
      class="workspace-brand brand"
      type="button"
      aria-label="Signa, về tin nhắn"
      @click="emit('navigate', 'chat')"
    >
      <span class="brand-mark"><Icon name="sign" :size="20" /></span
      ><span>signa<span class="brand-dot">.</span></span>
    </button>
    <div class="workspace-meta">
      <button class="text-button mobile-about" type="button" @click="emit('navigate', 'about')">
        Trang chủ
      </button>
      <button
        v-if="backendEnabled && !live"
        class="text-button"
        type="button"
        @click="emit('navigate', 'auth')"
      >
        Đăng nhập SignHub
      </button>
      <span v-else class="demo-label"
        ><i></i> {{ live ? 'Tài khoản SignHub' : 'Bản trải nghiệm' }}</span
      >
    </div>
  </header>
</template>
