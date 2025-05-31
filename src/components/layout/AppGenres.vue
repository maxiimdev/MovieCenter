<script setup lang="ts">
import { moviedbService } from '@/api/moviedb'
import { onMounted, ref } from 'vue'
import { GENRES } from '@/constants/genres'
import type { MovieGenres } from '@/types/Movie'
import GenreMovieCard from '@/components/layout/AppGenreCard.vue'
import { RouterLink } from 'vue-router'

const movieGenres = ref<MovieGenres[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Популярные жанры для отображения (можно настроить порядок)
const popularGenreIds = [28, 35, 18, 878, 27, 10749, 12, 16, 80, 14]

onMounted(async () => {
  try {
    loading.value = true
    error.value = null
    
    // Загружаем фильмы для каждого популярного жанра параллельно
    const genrePromises = popularGenreIds.map(async (genreId) => {
      try {
        const movies = await moviedbService.getMoviesByGenre(genreId)
        return {
          id: genreId.toString(),
          name: GENRES[genreId],
          movies: movies
        }
      } catch (err) {
        console.error(`Ошибка при загрузке жанра ${GENRES[genreId]}:`, err)
        return {
          id: genreId.toString(),
          name: GENRES[genreId],
          movies: []
        }
      }
    })
    
    const results = await Promise.all(genrePromises)
    movieGenres.value = results.filter(genre => genre.movies.length > 0)
    
  } catch (err) {
    console.error('Ошибка при получении фильмов по жанрам:', err)
    error.value = 'Не удалось загрузить фильмы. Попробуйте позже.'
  } finally {
    loading.value = false
  }
})

const scrollGenre = (genreId: string, direction: 'left' | 'right') => {
  const container = document.getElementById(`genre-${genreId}`)
  if (container) {
    const scrollAmount = 320 // Ширина карточки + отступ
    const currentScroll = container.scrollLeft
    const newScroll = direction === 'left' 
      ? currentScroll - scrollAmount * 3
      : currentScroll + scrollAmount * 3
    
    container.scrollTo({
      left: newScroll,
      behavior: 'smooth'
    })
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <!-- Заголовок страницы -->
    <div class="pt-8 pb-6 px-4 sm:px-6 lg:px-8">
      <div class="max-w-9xl mx-auto">
        <h1 class="text-4xl font-bold text-white mb-2">Фильмы по жанрам</h1>
        <p class="text-gray-400 text-lg">Откройте для себя лучшие фильмы в каждом жанре</p>
      </div>
    </div>

    <!-- Загрузка -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
      <p class="text-gray-400 text-lg">Загружаем фильмы...</p>
    </div>

    <!-- Ошибка -->
    <div v-else-if="error" class="flex flex-col items-center justify-center py-20">
      <div class="text-6xl mb-4">⚠️</div>
      <p class="text-red-400 text-lg mb-6 text-center max-w-md">{{ error }}</p>
      <button 
        @click="$router.go(0)" 
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200"
      >
        Попробовать снова
      </button>
    </div>

    <!-- Контент -->
    <div v-else class="pb-12">
      <!-- Жанр -->
      <section 
        v-for="genre in movieGenres" 
        :key="genre.id"
        class="mb-12"
      >
        <div class="px-4 sm:px-6 lg:px-8">
          <div class="max-w-9xl mx-auto">
            <!-- Заголовок жанра -->
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-2xl font-bold text-white">{{ genre.name }}</h2>
              
              <!-- Кнопки навигации -->
              <div class="hidden sm:flex space-x-2">
                <button
                  @click="scrollGenre(genre.id, 'left')"
                  class="p-2 rounded-full bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors duration-200"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  @click="scrollGenre(genre.id, 'right')"
                  class="p-2 rounded-full bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors duration-200"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Слайдер с фильмами -->
            <div class="relative">
              <div 
                :id="`genre-${genre.id}`"
                class="flex space-x-4 overflow-x-auto scrollbar-hide pb-4"
                style="scroll-snap-type: x mandatory;"
              >
                <div 
                  v-for="movie in genre.movies" 
                  :key="movie.id"
                  class="flex-none w-72 scroll-snap-align-start"
                >
                  <GenreMovieCard :movie="movie" />
                
                </div>
                <p class="pr-10 flex items-end cursor-pointer"><RouterLink to="/search">...Искать все</RouterLink></p>
              </div>
              
              <!-- Градиент для плавного перехода -->
              <div class="absolute top-0 right-0 w-12 h-full bg-gradient-to-l from-gray-900 to-transparent pointer-events-none hidden sm:block"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- Сообщение если нет жанров -->
      <div v-if="movieGenres.length === 0" class="text-center py-20">
        <div class="text-6xl mb-4">🎬</div>
        <p class="text-gray-400 text-lg">Фильмы временно недоступны</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Скрываем скроллбар для чистого вида */
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Плавная прокрутка */
.overflow-x-auto {
  scroll-behavior: smooth;
}

/* Адаптивные размеры карточек на мобильных */
@media (max-width: 640px) {
  .flex-none.w-72 {
    width: 16rem; /* w-64 */
  }
}

@media (max-width: 480px) {
  .flex-none.w-72 {
    width: 14rem; /* w-56 */
  }
}
</style>