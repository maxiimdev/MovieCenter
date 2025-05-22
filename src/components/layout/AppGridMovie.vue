<script setup lang="ts">
import MovieCard from '@/components/layout/AppMovieCard.vue'
import type { Movie } from '@/types/Movie';

defineProps({
  movies: {
    type: Array as () => Movie[],
    required: true
  },
  emptyMessage: {
    type: String,
    default: 'Фильмы не найдены'
  },
  showSearchLink: {
    type: Boolean,
    default: true
  },
  isLoading: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
    <template v-for="movie in movies" :key="movie.id">
      <MovieCard :movie="movie"/>
    </template>
    
    <!-- Сообщение, если фильмов нет -->
    <div 
      v-if="!movies.length"
      class="col-span-full flex flex-col items-center justify-center text-gray-600 my-12"
    >
      <i class="pi pi-info-circle text-4xl mb-4"></i>
      <p class="text-lg">{{ emptyMessage }}</p>
      <router-link
        v-if="showSearchLink"
        to="/"
        class="mt-4 bg-blue-500 text-white py-2 px-4 rounded-full hover:bg-blue-600 transition-colors"
      >
        Найти фильмы
      </router-link>
    </div>
  </div>
</template>