<script setup lang="ts">
import { moviedbService } from '@/api/moviedb'
import { onMounted, ref } from 'vue'
import { GENRES } from '@/constants/genres'
import type { MovieGenres } from '@/types/Movie'
import GenreMovieCard from '@/components/layout/AppGenreCard.vue'
import { RouterLink } from 'vue-router'
import { useMovieStore } from '@/stores/movieStore'

const movieStore = useMovieStore()

const movieGenres = ref<MovieGenres[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const selectedGenre = ref('')

// Популярные жанры для отображения
const popularGenreIds = [28, 35, 18, 878, 27, 10749, 12, 16, 80, 14]

onMounted(async () => {
  try {
    loading.value = true
    error.value = null

    // Сначала загружаем коллекцию
    await movieStore.loadMoviesCollection()

    // Затем загружаем фильмы по жанрам
    const genrePromises = popularGenreIds.map(async (genreId) => {
      try {
        const movies = await moviedbService.getMoviesByGenre(genreId)
        // Устанавливаем isAdd для каждого фильма
        movies.forEach((movie) => {
          movie.isAdd = movieStore.moviesCollection.some((m) => m.id === movie.id)
        })
        return {
          id: genreId.toString(),
          name: GENRES[genreId],
          movies: movies,
        }
      } catch (err) {
        console.error(`Ошибка при загрузке жанра ${GENRES[genreId]}:`, err)
        return {
          id: genreId.toString(),
          name: GENRES[genreId],
          movies: [],
        }
      }
    })

    movieGenres.value = (await Promise.all(genrePromises)).filter(
      (genre) => genre.movies.length > 0,
    )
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
    const scrollAmount = 320
    container.scrollTo({
      left:
        direction === 'left'
          ? container.scrollLeft - scrollAmount * 3
          : container.scrollLeft + scrollAmount * 3,
      behavior: 'smooth',
    })
  }
}

const scrollToGenre = (genreId: string) => {
  if (genreId) {
    const element = document.getElementById(`genre-section-${genreId}`)
    if (element) {
      const offset = 220 // Отступ сверху в пикселях
      const elementPosition = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth',
      })
    }
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <!-- Заголовок и выпадающий список -->
    <div class="pt-7 pb-6 px-4 sm:px-6 lg:px-8 sticky top-0 bg-gray-900 z-10">
      <div class="max-w-[90vw] mx-auto">
        <h1 class="text-3xl font-bold text-white mb-4">Фильмы по жанрам</h1>
        <div class="relative w-full sm:w-64 mb-4">
          <select
            v-model="selectedGenre"
            @change="scrollToGenre(selectedGenre)"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
          >
            <option value="">Выберите жанр</option>
            <option v-for="genre in movieGenres" :key="genre.id" :value="genre.id">
              {{ genre.name }}
            </option>
          </select>
          <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
            <svg
              class="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
        <p class="text-gray-400 text-base">Откройте для себя лучшие фильмы в каждом жанре</p>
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
      <section
        v-for="genre in movieGenres"
        :key="genre.id"
        :id="`genre-section-${genre.id}`"
        class="mb-12"
      >
        <div class="px-4 sm:px-6 lg:px-8">
          <div class="max-w-[90vw] mx-auto">
            <div class="flex items-center justify-between mb-6">
              <div
                class="text-2xl font-bold text-white flex items-center justify-between w-full sm:pr-10 pr-2"
              >
                <h2>{{ genre.name }}</h2>
                <RouterLink :to="`/genre/${genre.id}`" class="text-orange-600">
                  <span
                    class="bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent"
                  >
                    Все
                  </span>
                </RouterLink>
              </div>

              <div class="hidden sm:flex space-x-2">
                <button
                  @click="scrollGenre(genre.id, 'left')"
                  class="p-2 rounded-full bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors duration-200"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <button
                  @click="scrollGenre(genre.id, 'right')"
                  class="p-2 rounded-full bg-gray-800 border border-gray-700 hover:bg-gray-700 transition-colors duration-200"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div class="relative">
              <div
                :id="`genre-${genre.id}`"
                class="flex space-x-4 overflow-x-auto scrollbar-hide pb-4"
                style="scroll-snap-type: x mandatory"
              >
                <div
                  v-for="movie in genre.movies"
                  :key="movie.id"
                  class="flex-none w-48 md:w-72 scroll-snap-align-start"
                >
                  <GenreMovieCard :movie="movie" />
                </div>
                <div
                  class="flex-none w-16 flex items-center justify-center scroll-snap-align-start mr-10"
                >
                  <RouterLink
                    :to="`/genre/${genre.id}`"
                    class="flex items-center justify-center w-12 h-12 rounded-full bg-gray-800 border border-gray-600 hover:border-blue-500 hover:bg-blue-500/20 transition-all duration-300 group"
                  >
                    <svg
                      class="w-6 h-6 text-gray-400 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </RouterLink>
                </div>
              </div>
              <div
                class="absolute top-0 right-0 w-12 h-full bg-gradient-to-l from-gray-900 to-transparent pointer-events-none hidden sm:block"
              ></div>
            </div>
          </div>
        </div>
      </section>

      <div v-if="movieGenres.length === 0" class="text-center py-20">
        <div class="text-6xl mb-4">🎬</div>
        <p class="text-gray-400 text-lg">Фильмы временно недоступны</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.overflow-x-auto {
  scroll-behavior: smooth;
}

@media (max-width: 640px) {
  .flex-none.w-72 {
    width: 16rem;
  }
}

@media (max-width: 480px) {
  .flex-none.w-72 {
    width: 14rem;
  }
}

select {
  background-color: #1f2937;
  border: 1px solid #4b5563;
  color: white;
  padding: 0.5rem 2.5rem 0.5rem 1rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  width: 100%;
  max-width: 300px;
}

select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

select option {
  background-color: #1f2937;
  color: white;
}
</style>
