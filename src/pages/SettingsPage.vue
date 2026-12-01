<script setup>
import Icon from '../components/Icon.vue'
import { initials } from '../services/signhub'

defineProps({ theme: { type: String, required: true }, user: Object })
const emit = defineEmits(['navigate', 'set-theme', 'logout'])
</script>

<template>
  <section class="standard-page">
    <header class="page-heading">
      <div>
        <h1>Cài đặt</h1>
        <p>Quản lý giao diện và tài khoản.</p>
      </div>
    </header>
    <div class="settings-grid">
      <section class="content-card">
        <div class="section-heading">
          <span class="section-icon"><Icon name="sun" /></span>
          <div>
            <h2>Hiển thị</h2>
            <p>Chọn chế độ màu cho Signa.</p>
          </div>
        </div>
        <fieldset class="theme-options">
          <legend>Chế độ hiển thị</legend>
          <label
            v-for="option in [
              { value: 'light', label: 'Sáng', icon: 'sun' },
              { value: 'dark', label: 'Tối', icon: 'moon' },
              { value: 'system', label: 'Theo thiết bị', icon: 'monitor' },
            ]"
            :key="option.value"
            :class="{ active: theme === option.value }"
            ><input
              type="radio"
              name="theme"
              :value="option.value"
              :checked="theme === option.value"
              @change="emit('set-theme', option.value)"
            /><Icon :name="option.icon" />{{ option.label }}</label
          >
        </fieldset>
      </section>
      <section class="content-card">
        <div class="section-heading">
          <span class="section-icon"><Icon name="user" /></span>
          <div>
            <h2>Tài khoản</h2>
            <p>{{ user ? user.email : 'Bạn đang dùng bản trải nghiệm.' }}</p>
          </div>
        </div>
        <div v-if="user" class="settings-profile">
          <span class="avatar self">{{ initials(user.fullName || user.username || '') }}</span
          ><strong>{{ user.fullName || user.username }}</strong>
        </div>
        <button v-if="user" type="button" class="outline-button" @click="emit('logout')">
          Đăng xuất
        </button>
        <button v-else type="button" class="outline-button" @click="emit('navigate', 'auth')">
          Đăng nhập <Icon name="arrow" />
        </button>
      </section>
      <section class="content-card">
        <div class="section-heading">
          <span class="section-icon"><Icon name="lock" /></span>
          <div>
            <h2>Thiết bị và quyền riêng tư</h2>
            <p>Camera và micro chỉ mở sau khi bạn cấp quyền.</p>
          </div>
        </div>
        <button class="outline-button" type="button" @click="emit('navigate', 'practice')">
          Kiểm tra thiết bị <Icon name="arrow" />
        </button>
      </section>
      <section class="content-card">
        <div class="section-heading">
          <span class="section-icon"><Icon name="book" /></span>
          <div>
            <h2>Trợ giúp</h2>
            <p>Đọc cách đặt camera và sử dụng phụ đề.</p>
          </div>
        </div>
        <button class="outline-button" type="button" @click="emit('navigate', 'guide')">
          Mở hướng dẫn <Icon name="arrow" />
        </button>
      </section>
    </div>
  </section>
</template>
