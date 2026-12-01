<script setup>
import Icon from '../Icon.vue'
import { nav } from '../../navigation'

defineProps({ page: { type: String, required: true } })
const emit = defineEmits(['navigate'])
</script>

<template>
  <nav class="mobile-nav" aria-label="Điều hướng trên điện thoại">
    <button
      v-for="item in nav"
      :key="item.id"
      type="button"
      :aria-current="page === item.id ? 'page' : undefined"
      @click="emit('navigate', item.id)"
    >
      <Icon :name="item.icon" /><span>{{ item.short ?? item.label }}</span>
    </button>
  </nav>
</template>
