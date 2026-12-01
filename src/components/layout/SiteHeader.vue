<script setup>
import Icon from '../Icon.vue'
import { callsHref } from '../../siteRoutes'
</script>

<template>
  <header class="site-header">
    <div class="site-width site-header-inner">
      <a class="brand site-brand" href="#trang-chu" aria-label="Signa, về đầu trang">
        <span class="brand-mark"><Icon name="sign" :size="22" /></span>
        <span>signa<span class="brand-dot">.</span></span>
      </a>
      <nav class="site-links" aria-label="Điều hướng website">
        <a href="#tinh-nang">Tính năng</a>
        <a href="#tinh-huong">Tình huống</a>
        <a href="#trien-khai">Triển khai</a>
      </nav>
      <a class="primary-button site-launch" :href="callsHref">Dùng ứng dụng</a>
    </div>
  </header>
</template>
