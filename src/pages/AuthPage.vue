<script setup>
import { ref } from 'vue'
import Icon from '../components/Icon.vue'

const authMode = defineModel({ type: String, required: true })
const props = defineProps({ authenticate: Function })
const emit = defineEmits(['navigate', 'notify'])
const auth = ref({ name: '', email: '', password: '', confirm: '' })
const authError = ref('')
const pending = ref(false)

async function submitAuth() {
  if (pending.value) return
  const { name, email, password, confirm } = auth.value
  authError.value = ''
  if (authMode.value === 'register' && !name.trim()) authError.value = 'Vui lòng nhập họ và tên.'
  else if (authMode.value === 'register' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    authError.value = 'Vui lòng nhập email hợp lệ.'
  else if (!email || !password) authError.value = 'Vui lòng nhập thông tin đăng nhập.'
  else if (authMode.value === 'register' && password.length < 8)
    authError.value = 'Mật khẩu cần ít nhất 8 ký tự.'
  else if (authMode.value === 'register' && password !== confirm)
    authError.value = 'Mật khẩu xác nhận chưa khớp.'
  if (authError.value) return
  if (!props.authenticate) {
    emit('notify', 'Cấu hình máy chủ SignHub để sử dụng tài khoản.')
    return
  }
  pending.value = true
  try {
    await props.authenticate(authMode.value, { name, email, password })
    emit('navigate', 'chat')
  } catch (error) {
    authError.value = error.message
  } finally {
    pending.value = false
  }
}

function switchAuth() {
  if (pending.value) return
  authMode.value = authMode.value === 'login' ? 'register' : 'login'
  authError.value = ''
  auth.value.password = ''
  auth.value.confirm = ''
}
</script>

<template>
  <section class="auth-page">
    <div class="auth-visual">
      <button
        class="brand"
        type="button"
        aria-label="Signa, về tin nhắn"
        @click="emit('navigate', 'chat')"
      >
        <span class="brand-mark"><Icon name="sign" :size="22" /></span
        ><span>signa<span class="brand-dot">.</span></span>
      </button>
      <div>
        <h1>Trò chuyện bằng ngôn ngữ ký hiệu</h1>
        <p>Gọi video với khung hình cho tay và khuôn mặt, cùng vùng phụ đề riêng.</p>
      </div>
      <div class="demo-photo">
        <img
          src="/signa-camera.webp"
          alt="Khung hình minh họa cho cuộc gọi ký hiệu"
          width="768"
          height="768"
        />
        <div class="frame-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      </div>
    </div>
    <div class="auth-form-side">
      <button class="text-button auth-back" type="button" @click="emit('navigate', 'settings')">
        <Icon name="back" /> Về cài đặt
      </button>
      <div class="auth-form">
        <h2>{{ authMode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản' }}</h2>
        <p>{{ authenticate ? 'Sử dụng tài khoản SignHub' : 'Bản xem trước biểu mẫu Signa' }}</p>
        <form novalidate @submit.prevent="submitAuth">
          <label v-if="authMode === 'register'"
            >Họ và tên<input v-model="auth.name" type="text" autocomplete="name"
          /></label>
          <label
            >{{ authMode === 'login' ? 'Email hoặc tên đăng nhập' : 'Email'
            }}<input
              v-model.trim="auth.email"
              :type="authMode === 'login' ? 'text' : 'email'"
              :autocomplete="authMode === 'login' ? 'username' : 'email'"
              placeholder="ten@email.com"
          /></label>
          <label
            >Mật khẩu<input
              v-model="auth.password"
              type="password"
              :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'"
              placeholder="Ít nhất 8 ký tự"
          /></label>
          <label v-if="authMode === 'register'"
            >Xác nhận mật khẩu<input
              v-model="auth.confirm"
              type="password"
              autocomplete="new-password"
          /></label>
          <p v-if="authError" class="feedback error" role="alert">{{ authError }}</p>
          <button type="submit" class="primary-button" :disabled="pending">
            {{ authMode === 'login' ? 'Đăng nhập' : 'Đăng ký' }} <Icon name="arrow" />
          </button>
        </form>
        <p class="auth-switch">
          {{ authMode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?' }}
          <button class="text-button" type="button" @click="switchAuth">
            {{ authMode === 'login' ? 'Đăng ký' : 'Đăng nhập' }}
          </button>
        </p>
      </div>
    </div>
  </section>
</template>
