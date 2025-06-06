<script setup lang="ts">
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { useRouter } from 'vue-router'
import { GoogleAuthProvider } from 'firebase/auth'

import { computed, ref } from 'vue'
import AppLoader from '../components/common/AppLoader.vue'
import AppNotificationOpen from '@/components/common/AppNotificationOpen.vue'
import { useNotification } from '../composables/useNotification'

const { isNotificationOpen, errorMessage, openNotification } = useNotification()

const email = ref<string>('')
const password = ref<string>('')
const router = useRouter()
const provider = new GoogleAuthProvider()

const isLogin = ref<boolean>(true)
const isLoading = ref<boolean>(false)
const isEmail = ref<boolean>(false)
const showPassword = ref<boolean>(false)

const subtitleText = computed<string>(() => {
  return isLogin.value ? 'Нет аккаунта?' : 'Уже есть аккаунт?'
})

const linkAccountText = computed<string>(() => {
  return isLogin.value ? 'Зарегистрироваться' : 'Войти'
})

const submitButtonText = computed<string>(() => {
  return isLogin.value ? 'Войти в аккаунт' : 'Создать аккаунт'
})

const titleText = computed<string>(() => {
  return isLogin.value ? 'Добро пожаловать!' : 'Создать аккаунт'
})

const toggleAuth = () => (isLogin.value = !isLogin.value)

const validateForm = (): boolean => {
  if (!email.value || !password.value) {
    openNotification('Заполните все поля')
    return false
  }
  if (password.value.length < 6) {
    openNotification('Пароль должен содержать не менее 6 символов')
    return false
  }
  return true
}

const submitFormEmail = async (): Promise<void> => {
  if (!validateForm()) return
  isLoading.value = true

  try {
    const auth = getAuth()
    auth.languageCode = 'ru'
    if (isLogin.value) {
      await signInWithEmailAndPassword(auth, email.value, password.value)
    } else {
      await createUserWithEmailAndPassword(auth, email.value, password.value)
    }
    router.push('/home')
  } catch (error: unknown) {
    if (error instanceof Error) {
      openNotification(error.message)
    }
  } finally {
    isLoading.value = false
  }
}

const goEmail = () => {
  isEmail.value = true
}
const goBack = () => {
  isEmail.value = false
  email.value = ''
  password.value = ''
}

const submitFormGoogle = async (): Promise<void> => {
  isLoading.value = true

  try {
    const auth = getAuth()
    auth.languageCode = 'ru'
    await signInWithPopup(auth, provider)

    router.push('/home')
  } catch (error: unknown) {
    if (error instanceof Error) {
      openNotification(error.message)
    }
  } finally {
    isLoading.value = false
  }
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}
</script>

<template>
  <transition name="notification" appear>
    <AppNotificationOpen v-if="isNotificationOpen" :message="errorMessage" />
  </transition>
  <AppLoader v-if="isLoading" :is-loading="isLoading" />

  <div
    v-else
    class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden"
  >
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        class="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
      ></div>
      <div
        class="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000"
      ></div>
      <div
        class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"
      ></div>
    </div>

    <!-- Floating particles -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        class="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400/60 rounded-full animate-float"
      ></div>
      <div
        class="absolute top-3/4 right-1/4 w-3 h-3 bg-purple-400/60 rounded-full animate-float-delayed"
      ></div>
      <div
        class="absolute top-1/2 right-1/3 w-1 h-1 bg-pink-400/60 rounded-full animate-float-slow"
      ></div>
      <div
        class="absolute bottom-1/4 left-1/3 w-2 h-2 bg-indigo-400/60 rounded-full animate-float"
      ></div>
    </div>

    <main class="flex items-center justify-center min-h-screen p-4 relative z-10">
      <div class="w-full max-w-md">
        <!-- Main Container -->
        <div
          class="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden"
        >
          <!-- Header Section -->
          <div class="px-8 pt-8 pb-6 text-center">
            <!-- Logo -->
            <div class="flex items-center justify-center mb-6">
              <div class="relative">
                <div
                  class="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
                >
                  <i class="pi pi-play text-white text-2xl"></i>
                </div>
                <div
                  class="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl blur opacity-50"
                ></div>
              </div>
            </div>

            <!-- Title -->
            <h1
              class="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2"
            >
              MovieCenter
            </h1>

            <!-- Subtitle -->
            <div v-if="!isEmail" class="space-y-2">
              <h2 class="text-2xl font-semibold text-white">Добро пожаловать!</h2>
              <p class="text-gray-300">Выберите способ входа в систему</p>
            </div>

            <div v-else class="space-y-2">
              <h2 class="text-2xl font-semibold text-white">{{ titleText }}</h2>
              <div class="flex items-center justify-center space-x-2 text-sm">
                <span class="text-gray-300">{{ subtitleText }}</span>
                <button
                  @click="toggleAuth"
                  class="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200"
                >
                  {{ linkAccountText }}
                </button>
              </div>
            </div>
          </div>

          <!-- Content Section -->
          <div class="px-8 pb-8">
            <!-- Auth Method Selection -->
            <div v-if="!isEmail" class="space-y-4">
              <button
                @click="goEmail"
                class="w-full group relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/25"
              >
                <div class="flex items-center justify-center space-x-3">
                  <i class="pi pi-envelope text-lg"></i>
                  <span>Войти с Email</span>
                </div>
                <div
                  class="absolute inset-0 bg-white/10 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                ></div>
              </button>

              <div class="relative flex items-center justify-center py-4">
                <div class="absolute inset-0 flex items-center">
                  <div class="w-full border-t border-white/20"></div>
                </div>
                <div class="relative bg-slate-900/50 px-4">
                  <span class="text-gray-300 text-sm">или</span>
                </div>
              </div>

              <button
                @click="submitFormGoogle"
                class="w-full group relative overflow-hidden bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-red-500/25"
              >
                <div class="flex items-center justify-center space-x-3">
                  <i class="pi pi-google text-lg"></i>
                  <span>Войти с Google</span>
                </div>
                <div
                  class="absolute inset-0 bg-white/10 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                ></div>
              </button>
            </div>

            <!-- Email Form -->
            <form v-else @submit.prevent="submitFormEmail" class="space-y-6">
              <!-- Email Input -->
              <div class="space-y-2">
                <label for="email" class="block text-sm font-medium text-gray-200">
                  Email адрес
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i class="pi pi-envelope text-gray-400"></i>
                  </div>
                  <input
                    v-model="email"
                    type="email"
                    id="email"
                    class="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="example@email.com"
                  />
                </div>
              </div>

              <!-- Password Input -->
              <div class="space-y-2">
                <label for="password" class="block text-sm font-medium text-gray-200">
                  Пароль
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <i class="pi pi-lock text-gray-400"></i>
                  </div>
                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    id="password"
                    class="w-full pl-10 pr-12 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Введите пароль"
                  />
                  <button
                    type="button"
                    @click="togglePasswordVisibility"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                class="w-full group relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/25"
              >
                <div class="flex items-center justify-center space-x-3">
                  <i class="pi pi-sign-in text-lg"></i>
                  <span>{{ submitButtonText }}</span>
                </div>
                <div
                  class="absolute inset-0 bg-white/10 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                ></div>
              </button>

              <!-- Back Button -->
              <button
                type="button"
                @click="goBack"
                class="w-full group relative overflow-hidden bg-gray-600/50 hover:bg-gray-600/70 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                <div class="flex items-center justify-center space-x-3">
                  <i class="pi pi-arrow-left text-sm"></i>
                  <span>Назад</span>
                </div>
              </button>
            </form>
          </div>
        </div>

        <!-- Footer -->
        <div class="text-center mt-8">
          <p class="text-gray-400 text-sm">© 2025 MovieCenter. Все права защищены.</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Custom animations */
@keyframes pulse {
  0%,
  100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.8;
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes float-delayed {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-15px);
  }
}

@keyframes float-slow {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-pulse {
  animation: pulse 3s ease-in-out infinite;
}

.delay-1000 {
  animation-delay: 1s;
}

.delay-2000 {
  animation-delay: 2s;
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-float-delayed {
  animation: float-delayed 8s ease-in-out infinite;
  animation-delay: 2s;
}

.animate-float-slow {
  animation: float-slow 10s ease-in-out infinite;
  animation-delay: 4s;
}

/* Notification transitions */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from,
.notification-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Input focus glow effect */
input:focus {
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
}

/* Button hover effects */
button:active {
  transform: scale(0.98);
}

/* Glassmorphism effect */
.backdrop-blur-xl {
  backdrop-filter: blur(24px);
}

/* Custom scrollbar for mobile */
::-webkit-scrollbar {
  width: 0px;
  background: transparent;
}

/* Smooth transitions */
* {
  transition-property:
    color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow,
    transform, filter, backdrop-filter;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* Enhanced focus styles */
input:focus-visible,
button:focus-visible {
  outline: 2px solid rgba(59, 130, 246, 0.5);
  outline-offset: 2px;
}

/* Mobile optimizations */
@media (max-width: 640px) {
  .backdrop-blur-xl {
    backdrop-filter: blur(16px);
  }
}
</style>
