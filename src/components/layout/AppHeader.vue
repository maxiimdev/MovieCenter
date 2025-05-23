<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useRoute } from 'vue-router'

const userStore = useUserStore()
const route = useRoute()
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)

interface IMenu {
  label: string
  icon: string
  path: string
  class?: string
  badge?: number
}

const itemsLeft = ref<IMenu[]>([
  { label: 'Главная', icon: 'pi pi-home', path: '/home' },
  { label: 'Коллекция', icon: 'pi pi-bookmark', path: '/collection' },
  { label: 'Популярное', icon: 'pi pi-star', path: '/popular' },
])

const itemsRight = ref<IMenu[]>([
  { label: 'Поиск', icon: 'pi pi-search', path: '/search' },
  { label: 'Сообщения', icon: 'pi pi-comments', path: '/messages', badge: 3 },
  { label: 'Профиль', icon: 'pi pi-user', path: '/profile' },
])

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header 
    v-if="userStore.userId"
    :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      isScrolled 
        ? 'bg-gray-900/95 backdrop-blur-md shadow-2xl py-3' 
        : 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 py-5'
    ]"
  >
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-1 left-1/4 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
      <div class="absolute -top-1 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
    </div>

    <nav class="container mx-auto px-6 relative">
      <div class="flex items-center justify-between">
        
        <!-- Left Navigation - Desktop -->
        <div class="hidden lg:flex items-center space-x-8">
          <div 
            v-for="(item, index) in itemsLeft" 
            :key="index"
            class="relative group"
          >
            <router-link
              :to="item.path"
              :class="[
                'flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300',
                'hover:bg-white/10 hover:text-blue-400 hover:scale-105',
                'text-gray-300 hover:shadow-lg hover:shadow-blue-500/20',
                route.path === item.path ? 'text-blue-400 bg-blue-500/10 shadow-md shadow-blue-500/20' : ''
              ]"
            >
              <i :class="[item.icon, 'text-lg']"></i>
              <span class="font-medium">{{ item.label }}</span>
            </router-link>
            
            <!-- Hover indicator -->
            <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 group-hover:w-full transition-all duration-300"></div>
          </div>
        </div>

        <!-- Logo -->
        <div class="flex-1 lg:flex-none lg:absolute lg:left-1/2 lg:transform lg:-translate-x-1/2">
          <router-link to="/home" class="group">
            <div class="flex items-center space-x-3">
              <div class="relative">
                <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <i class="pi pi-play text-white text-xl"></i>
                </div>
                <div class="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
              </div>
              <h1 :class="[
                'text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent',
                'group-hover:from-blue-300 group-hover:via-purple-300 group-hover:to-pink-300 transition-all duration-300'
              ]">
                MovieCenter
              </h1>
            </div>
          </router-link>
        </div>

        <!-- Right Navigation - Desktop -->
        <div class="hidden lg:flex items-center space-x-6">
          <div 
            v-for="(item, index) in itemsRight" 
            :key="index"
            class="relative group"
          >
            <router-link
              :to="item.path"
              :class="[
                'flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 relative',
                'hover:bg-white/10 hover:text-blue-400 hover:scale-105',
                'text-gray-300 hover:shadow-lg hover:shadow-blue-500/20',
                route.path === item.path ? 'text-blue-400 bg-blue-500/10 shadow-md shadow-blue-500/20' : ''
              ]"
            >
              <div class="relative">
                <i :class="[item.icon, 'text-lg']"></i>
                <!-- Notification badge -->
                <span 
                  v-if="item.badge" 
                  class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse"
                >
                  {{ item.badge }}
                </span>
              </div>
              <span v-if="item.label" class="font-medium">{{ item.label }}</span>
            </router-link>
            
            <!-- Hover indicator -->
            <div class="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 group-hover:w-full transition-all duration-300"></div>
          </div>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="toggleMobileMenu"
          class="lg:hidden flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-300"
        >
          <div class="relative w-6 h-6">
            <span :class="[
              'absolute h-0.5 w-6 bg-current transform transition-all duration-300',
              isMobileMenuOpen ? 'rotate-45 top-2.5' : 'top-1'
            ]"></span>
            <span :class="[
              'absolute h-0.5 w-6 bg-current transform transition-all duration-300 top-2.5',
              isMobileMenuOpen ? 'opacity-0' : 'opacity-100'
            ]"></span>
            <span :class="[
              'absolute h-0.5 w-6 bg-current transform transition-all duration-300',
              isMobileMenuOpen ? '-rotate-45 top-2.5' : 'top-4'
            ]"></span>
          </div>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div :class="[
        'lg:hidden absolute top-full left-0 right-0 mt-2 mx-4 rounded-2xl overflow-hidden transition-all duration-300',
        'bg-gray-900/95 backdrop-blur-md border border-gray-700/50 shadow-2xl',
        isMobileMenuOpen ? 'opacity-100 visible max-h-96' : 'opacity-0 invisible max-h-0'
      ]">
        <div class="p-6 space-y-4">
          <!-- Mobile Left Items -->
          <div class="space-y-3">
            <div 
              v-for="(item, index) in itemsLeft" 
              :key="`mobile-left-${index}`"
            >
              <router-link
                :to="item.path"
                @click="closeMobileMenu"
                :class="[
                  'flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300',
                  'hover:bg-white/10 hover:text-blue-400',
                  'text-gray-300',
                  route.path === item.path ? 'text-blue-400 bg-blue-500/10' : ''
                ]"
              >
                <i :class="[item.icon, 'text-lg']"></i>
                <span class="font-medium">{{ item.label }}</span>
              </router-link>
            </div>
          </div>

          <div class="border-t border-gray-700/50 pt-4">
            <!-- Mobile Right Items -->
            <div class="space-y-3">
              <div 
                v-for="(item, index) in itemsRight" 
                :key="`mobile-right-${index}`"
              >
                <router-link
                  :to="item.path"
                  @click="closeMobileMenu"
                  :class="[
                    'flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 relative',
                    'hover:bg-white/10 hover:text-blue-400',
                    'text-gray-300',
                    route.path === item.path ? 'text-blue-400 bg-blue-500/10' : ''
                  ]"
                >
                  <div class="relative">
                    <i :class="[item.icon, 'text-lg']"></i>
                    <span 
                      v-if="item.badge" 
                      class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
                    >
                      {{ item.badge }}
                    </span>
                  </div>
                  <span class="font-medium">{{ item.label }}</span>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Bottom border gradient -->
    <div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
  </header>

  <!-- Spacer to prevent content from hiding under fixed header -->
  <div v-if="userStore.userId" :class="isScrolled ? 'h-16' : 'h-20'"></div>
</template>

<style scoped>
/* Custom animations */
@keyframes pulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.8;
  }
}

.animate-pulse {
  animation: pulse 3s ease-in-out infinite;
}

.delay-1000 {
  animation-delay: 1s;
}

/* Smooth hover transitions */
.group:hover .group-hover\:scale-110 {
  transform: scale(1.1);
}

.group:hover .group-hover\:opacity-75 {
  opacity: 0.75;
}

.group:hover .group-hover\:from-blue-300 {
  --tw-gradient-from: #93c5fd;
}

.group:hover .group-hover\:via-purple-300 {
  --tw-gradient-via: #c4b5fd;
}

.group:hover .group-hover\:to-pink-300 {
  --tw-gradient-to: #f9a8d4;
}
</style>