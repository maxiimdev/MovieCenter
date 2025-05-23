<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import { useUserStore } from './stores/userStore'
import { getMoviesFromCollection, onAuthChange } from './api/firebase'
import AppLoader from './components/common/AppLoader.vue'
import { useMovieStore } from './stores/movieStore'

const movieStore = useMovieStore()

const userStore = useUserStore()
const isLoading = ref(true)



onMounted(() => {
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


</script>

<template>
  <AppLoader v-if="isLoading" />

  <template v-else>
    <AppHeader />
    <RouterView />
  </template>
</template>
