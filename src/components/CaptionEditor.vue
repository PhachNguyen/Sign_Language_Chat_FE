<script setup>
import { computed, ref } from 'vue'
import Icon from './Icon.vue'

const props = defineProps({ practice: Boolean })
const emit = defineEmits(['add'])
const draft = ref('')
const sample = ref('')
const samples = ['Xin chào', 'Cảm ơn bạn', 'Hẹn gặp lại']
const hasDraft = computed(() => Boolean(draft.value.trim()))

function selectSample(text) {
  draft.value = text
  sample.value = text
}

function clear() {
  selectSample('')
}

function add() {
  if (!hasDraft.value) return
  emit('add', draft.value.trim())
  clear()
}

function append(text) {
  sample.value = ''
  draft.value = [draft.value.trim(), text.trim()].filter(Boolean).join(' ').slice(0, 240)
}

defineExpose({ append })
</script>

<template>
  <section class="content-card caption-editor" aria-labelledby="caption-title">
    <div class="section-heading">
      <span class="section-icon"><Icon :name="props.practice ? 'scan' : 'captions'" /></span>
      <div>
        <h2 id="caption-title">{{ props.practice ? 'Thử phụ đề từ ký hiệu' : 'Soạn phụ đề' }}</h2>
        <p>
          {{
            props.practice
              ? 'Chọn một kết quả mẫu, sau đó sửa nội dung trước khi thêm vào bản xem trước.'
              : 'Bạn có thể nhập phụ đề thủ công để xem cách hiển thị trong phòng.'
          }}
        </p>
      </div>
    </div>
    <div
      v-if="props.practice"
      class="sample-options"
      role="group"
      aria-label="Kết quả nhận diện mẫu"
    >
      <button
        v-for="text in samples"
        :key="text"
        type="button"
        class="outline-button"
        :aria-pressed="sample === text"
        @click="selectSample(text)"
      >
        {{ text }}
      </button>
    </div>
    <form class="caption-form" @submit.prevent="add">
      <label for="caption-draft">Nội dung phụ đề</label>
      <textarea
        id="caption-draft"
        v-model="draft"
        rows="3"
        maxlength="240"
        placeholder="Nhập nội dung để hiển thị dưới video"
      ></textarea>
      <div class="caption-actions">
        <button class="text-button" type="button" :disabled="!draft" @click="clear">
          Xóa nội dung
        </button>
        <button class="primary-button" type="submit" :disabled="!hasDraft">
          <Icon name="plus" /> Thêm phụ đề
        </button>
      </div>
    </form>
  </section>
</template>
