<script setup lang="ts">
import { ref } from 'vue'
import { moviedbService } from '@/api/moviedb'
import type { Movie } from '@/types/Movie'
import { useMovieStore } from '@/stores/movieStore'
import AppGridMovie from '@/components/layout/AppGridMovie.vue'

const movieStore = useMovieStore()
const searchQuery = ref('')
const isLoading = ref(false)

async function searchMovies() {
  if (searchQuery.value.length < 3) return

  try {
    isLoading.value = true
    const results: Movie[] = await moviedbService.searchMovies(searchQuery.value)
    movieStore.movies = results
  } catch (error) {
    console.error('Ошибка поиска:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-gray-100">
    <div class="container mx-auto p-6">
      <form @submit.prevent="searchMovies" class="mb-6">
        <div class="flex w-full max-w-2xl mx-auto">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Поиск фильмов..."
            class="border border-gray-300 rounded-l-lg p-3 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
            minlength="3"
          />

          <button
            type="submit"
            class="bg-blue-600 text-white px-6 rounded-r-lg hover:bg-blue-700 transition"
          >
            <i class="pi pi-search mr-2"></i>
            Поиск
          </button>
        </div>
      </form>
      <AppGridMovie
        :movies="movieStore.movies || []"
        :emptyMessage="'Фильмы не найдены'"
        :showSearchLink="false"
        :isLoading="isLoading"
      />
    </div>
      <div v-if="isLoading" class="flex justify-center my-8">
        <div class="loader">Загрузка...</div>
        <!-- Замени на компонент загрузки -->
      </div>
    
  </main>
</template>


