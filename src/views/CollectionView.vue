<template>
  <main class="min-h-screen bg-gray-100 py-12 px-6">
    <div class="container mx-auto">
      <h1 class="text-3xl font-bold text-gray-800 mb-8 text-center">Добавленные фильмы</h1>

      <div v-if="isLoading" class="flex justify-center my-8">
        <div class="loader">Загрузка...</div>
        <!-- Замени на компонент загрузки -->
      </div>

      <MovieGrid
        :movies="movieStore.moviesCollection || []"
        :emptyMessage="'Фильмы не найдены'"
        :showSearchLink="false"
        :isLoading="isLoading"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useMovieStore } from '@/stores/movieStore'
import MovieGrid from '@/components/layout/AppGridMovie.vue'
import { getMoviesFromCollection } from '@/api/firebase'

const isLoading = ref(false)

const movieStore = useMovieStore()

onMounted(async () => {
  getMoviesFromCollection()
    .then((movies) => {
      movieStore.moviesCollection = movies
      isLoading.value = false
    })
    .catch((error) => {
      console.error('Ошибка при получении фильмов:', error)
      isLoading.value = false
    })
})
</script>
