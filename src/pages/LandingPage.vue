<script setup>
import { onMounted } from 'vue'
import AboutPage from './AboutPage.vue'
import SiteHeader from '../components/layout/SiteHeader.vue'
import SiteFooter from '../components/layout/SiteFooter.vue'

onMounted(() => {
  const section = document.getElementById(window.location.hash.slice(1))
  section?.scrollIntoView({ behavior: 'instant' })
})
</script>

<template>
  <div id="trang-chu" class="site-shell">
    <a class="site-skip" href="#noi-dung">Đến nội dung chính</a>
    <SiteHeader />
    <main id="noi-dung" class="site-width" tabindex="-1"><AboutPage /></main>
    <SiteFooter />
  </div>
</template>
