<script setup>
import { ref } from 'vue'
import { useViewportEntry } from '../composables/useViewportEntry'

const block = ref(null)
const revealed = ref(false)

useViewportEntry(
  block,
  () => {
    revealed.value = true
  },
  { rootMargin: '0px 0px -48px 0px' },
)
</script>

<template>
  <div ref="block" :class="{ 'viewport-revealed': revealed }"><slot /></div>
</template>
