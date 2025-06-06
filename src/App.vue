<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import { useUserStore } from './stores/userStore'
import { getMoviesFromCollection, onAuthChange } from './api/firebase'
import AppLoader from './components/common/AppLoader.vue'
import { useMovieStore } from './stores/movieStore'

const movieStore = useMovieStore()

const userStore = useUserStore()
const isLoading = ref(true)
const showScrollToTop = ref(false)

const handleScroll = () => {
  showScrollToTop.value = window.scrollY > 300 // Показываем кнопку, если прокрутка > 300px
}

// Плавная прокрутка к началу
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  // Слушаем изменения состояния аутентификации
  onAuthChange((user) => {
    if (user) {
      userStore.setUserId(user.uid)
    } else {
      userStore.setUserId('')
    }

    getMoviesFromCollection()
      .then((movies) => {
        movieStore.moviesCollection = movies
        isLoading.value = false
      })
      .catch((error) => {
        console.error('Ошибка при получении фильмов:', error)
        isLoading.value = false
      })

    isLoading.value = false
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <AppLoader v-if="isLoading" :is-loading="isLoading"/>

  <template v-else>
    <button
      v-if="showScrollToTop"
      @click="scrollToTop"
      class="fixed bottom-6 right-6 p-3 rounded-full bg-pink-600 hover:bg-pink-700 text-white shadow-lg transition-all duration-200 z-20"
      title="Наверх"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M5 10l7-7m0 0l7 7m-7-7v18"
        />
      </svg>
    </button>
    <AppHeader />
    <RouterView />
  </template>
</template>
