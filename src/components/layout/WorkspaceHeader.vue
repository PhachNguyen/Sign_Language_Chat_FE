<script setup>
import Icon from '../Icon.vue'
import { computed } from 'vue'
import { infoNav, nav } from '../../navigation'

const props = defineProps({ page: { type: String, required: true } })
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
      <span class="demo-label"><i></i> Bản trải nghiệm</span>
    </div>
  </header>
</template>
