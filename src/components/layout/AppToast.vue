<script setup>
import Icon from '../Icon.vue'

defineProps({ notice: { type: String, required: true } })
const emit = defineEmits(['dismiss'])
</script>

<template>
  <div class="toast" role="status">
    <Icon name="info" /><span>{{ notice }}</span
    ><button type="button" class="icon-button" aria-label="Đóng thông báo" @click="emit('dismiss')">
      <Icon name="x" />
    </button>
  </div>
</template>
