<script setup>
import Icon from '../Icon.vue'

defineProps({ roomReturn: { type: String, required: true }, live: Boolean })
const emit = defineEmits(['leave'])
</script>

<template>
  <header class="workspace-bar call-bar">
    <button type="button" class="text-button" @click="emit('leave')">
      <Icon name="back" />
      {{
        roomReturn === 'contacts'
          ? 'Về bạn bè'
          : roomReturn === 'calls'
            ? 'Về cuộc gọi'
            : 'Về hội thoại'
      }}
    </button>
    <span class="demo-label"><i></i> {{ live ? 'Phòng gọi SignHub' : 'Phòng gọi mẫu' }}</span>
  </header>
</template>
