<script setup lang="ts">
import MovieCard from '@/components/layout/AppMovieCard.vue'
import type { Movie } from '@/types/Movie'

defineProps({
  movies: {
    type: Array as () => Movie[],
    required: true,
  },
  emptyMessage: {
    type: String,
    default: 'Фильмы не найдены',
  },
  showSearchLink: {
    type: Boolean,
    default: true,
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <!-- Лоадер с современным дизайном -->
  <div
    v-if="isLoading"
    class="min-h-screen p-8 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800"
  >
    <div class="gap-6 max-w-7xl mx-auto">
      <div v-for="n in 8" :key="n" class="loading-card">
        <div class="loading-shimmer"></div>
      </div>
    </div>
  </div>

  <!-- Основной контент -->
  <div
    v-else
    class="min-h-screen p-8 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 relative"
  >
    <!-- Фоновый эффект -->
    <div class="absolute inset-4 bg-white/5 backdrop-blur-sm rounded-3xl"></div>

    <!-- Сетка карточек -->
    <div
      v-if="movies.length"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1 gap-6 max-w-7xl mx-auto relative z-10"
    >
      <div
        v-for="(movie, index) in movies"
        :key="movie.id"
        class="movie-card-wrapper transform transition-all duration-500 hover:scale-101"
        :style="{ animationDelay: `${index * 0.1}s` }"
      >
        <MovieCard :movie="movie" />
      </div>
    </div>

    <!-- Пустое состояние -->
  </div>
</template>

<style scoped>
/* Анимации появления карточек */
.movie-card-wrapper {
  animation: slideInUp 0.6s ease-out both;
  transform-origin: center bottom;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Лоадер карточки */

.loading-shimmer {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}
</style>
