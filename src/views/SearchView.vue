<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { moviedbService } from '@/api/moviedb'
import type { Movie } from '@/types/Movie'
import { useMovieStore } from '@/stores/movieStore'
import AppGridMovie from '@/components/layout/AppGridMovie.vue'
import AppLoader from '@/components/common/AppLoader.vue'
import { GENRES } from '@/constants/genres'
import { debounce } from 'lodash'

const movieStore = useMovieStore()
const searchQuery = ref('')
const isLoading = ref(false)
const hasSearched = ref(false)
const isSearch = ref(false)

// Debounced search function to limit frequent API calls
const debouncedSearch = debounce(async (query: string) => {
  if (query.length < 3) return

  try {
    isSearch.value = true
    hasSearched.value = true
    const results: Movie[] = await moviedbService.searchMovies(query)
    movieStore.movies = results
    // Update movie status after search results are fetched
    movieStore.updateMoviesStatusLocal()
  } catch (error) {
    console.error('Ошибка поиска:', error)
  } finally {
    isSearch.value = false
  }
}, 500)

watch(
  () => movieStore.moviesCollection.length,
  (newLength, oldLength) => {
    if (newLength !== oldLength && movieStore.movies) {
      movieStore.updateMoviesStatusLocal()
    }
  },
)

// Trigger search on input change
watch(searchQuery, (newQuery) => {
  debouncedSearch(newQuery)
})

// Load movie collection on component mount
onMounted(async () => {
  await movieStore.loadMoviesCollection()
})
</script>

<template>
  <AppLoader v-if="isLoading" :is-loading="isLoading" />

  <main
    v-else
    class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden"
  >
    <!-- Фоновые декоративные элементы -->

    <!-- Анимированные фоновые круги -->
    <div
      class="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
    ></div>
    <div
      class="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
      style="animation-delay: 2s"
    ></div>
    <div
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-pulse"
      style="animation-delay: 4s"
    ></div>

    <div class="container mx-auto md:px-6 py-12 relative z-10">
      <!-- Заголовок страницы -->
      <div class="text-center mb-12">
        <h1
          class="sm:text-5xl text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent"
        >
          Поиск Фильмов
        </h1>
        <p class="text-xl text-gray-300 max-w-2xl mx-auto">
          Откройте для себя удивительный мир кинематографа
        </p>
      </div>

      <!-- Форма поиска -->
      <div class="max-w-4xl mx-auto mb-16 px-5">
        <form @submit.prevent="debouncedSearch(searchQuery)" class="relative">
          <div class="relative group">
            <!-- Фоновый эффект для поля ввода -->
            <div
              class="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"
            ></div>

            <div
              class="relative flex items-center bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden shadow-2xl"
            >
              <!-- Иконка поиска -->
              <div class="pl-6 pr-4 py-6">
                <svg
                  class="w-6 h-6 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>

              <!-- Поле ввода -->
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Введите название фильма..."
                class="flex-1 bg-transparent text-white placeholder-gray-400 text-lg py-6 pr-4 focus:outline-none"
                minlength="3"
              />

              <!-- Кнопка поиска -->
              <button
                @click="debouncedSearch(searchQuery)"
                type="submit"
                :disabled="isLoading || searchQuery.length < 3"
                class="px-8 hidden md:block py-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <span v-if="!isLoading" class="flex items-center gap-2">
                  <span>Поиск</span>
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M13 7l5 5-5 5M6 12h12"
                    ></path>
                  </svg>
                </span>
                <span v-else class="flex items-center gap-2">
                  <svg class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle
                      class="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="4"
                    ></circle>
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Поиск...</span>
                </span>
              </button>
            </div>
          </div>
        </form>

        <!-- Подсказка -->
        <div class="text-center mt-4">
          <p class="text-gray-400 text-sm">Введите минимум 3 символа для начала поиска</p>
        </div>
      </div>

      <!-- Популярные жанры (декоративные кнопки) -->
      <div class="max-w-4xl mx-auto mb-12">
        <div class="text-center mb-6">
          <h3 class="text-xl font-semibold text-white mb-2">Популярные жанры</h3>
        </div>
        <div class="flex flex-wrap justify-center gap-3">
          <button
            v-for="[id, genre] in Object.entries(GENRES).slice(0, 7)"
            :key="id"
            class="sm:px-6 px-3 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
          >
            <RouterLink :to="`/genre/${id}`">{{ genre }}</RouterLink>
          </button>
        </div>
      </div>
      <AppLoader v-if="isSearch" :is-loading="isLoading" />

      <!-- Результаты поиска -->
      <div class="relative" v-if="movieStore.movies && !isSearch">
        <!-- Фон для результатов -->
        <div
          v-if="hasSearched"
          class="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-3xl -m-8"
        ></div>

        <div class="relative z-10">
          <!-- Заголовок результатов -->
          <div v-if="hasSearched && !isLoading" class="text-center mb-8">
            <h2 class="text-2xl font-bold text-white mb-2">
              Результаты поиска
              <span v-if="searchQuery" class="text-purple-400">"{{ searchQuery }}"</span>
            </h2>
            <p class="text-gray-400">Найдено: {{ movieStore.movies?.length || 0 }} фильмов</p>
          </div>

          <!-- Компонент с результатами -->
          <AppGridMovie
            :movies="movieStore.movies || []"
            :emptyMessage="
              hasSearched
                ? 'По вашему запросу ничего не найдено'
                : 'Введите запрос для поиска фильмов'
            "
            :showSearchLink="false"
            :isLoading="isLoading"
          />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Дополнительные анимации */
@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

/* Стилизация скроллбара */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}
</style>
