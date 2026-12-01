<script setup>
import { ref } from 'vue'
import Icon from '../Icon.vue'
defineProps({ people: { type: Array, required: true } })

const dialog = ref(null)
const emit = defineEmits(['open-chat'])

function selectPerson(id) {
  dialog.value.close()
  emit('open-chat', id)
}

defineExpose({ show: () => dialog.value?.showModal() })
</script>

<template>
  <dialog ref="dialog" class="dialog" aria-labelledby="new-title" @click.self="dialog.close()">
    <div class="dialog-inner">
      <div class="directory-header">
        <h2 id="new-title">Cuộc trò chuyện mới</h2>
        <button
          class="icon-button"
          type="button"
          aria-label="Đóng"
          autofocus
          @click="dialog.close()"
        >
          <Icon name="x" />
        </button>
      </div>
      <p>Chọn một người bạn để mở hội thoại.</p>
      <button
        v-for="person in people"
        :key="person.id"
        type="button"
        class="dialog-person"
        @click="selectPerson(person.id)"
      >
        <span :class="['avatar', person.tone]">{{ person.initials }}</span
        ><strong>{{ person.name }}</strong
        ><Icon name="arrow" />
      </button>
    </div>
  </dialog>
</template>
