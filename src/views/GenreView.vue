<script setup lang="ts">
import { moviedbService } from '@/api/moviedb'
import AppGenreCard from '@/components/layout/AppGenreCard.vue'
import type { Movie } from '@/types/Movie'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GENRES } from '@/constants/genres'
import { useMovieStore } from '@/stores/movieStore'

// Получаем текущий маршрут и роутер
const route = useRoute()
const router = useRouter()
const movieStore = useMovieStore()

// Реактивные переменные
const movies = ref<Movie[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const error = ref<string | null>(null)
const currentApiPage = ref(1)
const hasMoreMovies = ref(true)
const isScrollListenerActive = ref(false)

// Получаем ID из параметров маршрута
const genreId = computed(() => +route.params.id)

// Получаем название жанра
const genreName = computed(() => {
  return GENRES[genreId.value] || 'Неизвестный жанр'
})

// Отслеживаем изменения genreId для перезагрузки данных
watch(
  genreId,
  (newGenreId, oldGenreId) => {
    if (newGenreId !== oldGenreId && newGenreId) {
      resetAndLoadMovies()
    }
  },
  { immediate: false }
)

// Функция для проверки прокрутки и подгрузки следующей страницы
const handleScrollPage = () => {
  if (!isScrollListenerActive.value || loadingMore.value || !hasMoreMovies.value) {
    return
  }

  const bottomOfWindow = 
    window.innerHeight + window.scrollY >= document.documentElement.offsetHeight - 200

  if (bottomOfWindow) {
    loadMoreMovies()
  }
}

// Сброс состояния и загрузка фильмов
const resetAndLoadMovies = async () => {
  // Сбрасываем состояние
  movies.value = []
  currentApiPage.value = 1
  hasMoreMovies.value = true
  error.value = null
  isScrollListenerActive.value = false

  // Прокручиваем к началу страницы при смене жанра
  window.scrollTo({ top: 0, behavior: 'smooth' })

  // Загружаем фильмы
  await loadMovies()
}

// Загрузка фильмов (первая страница)
const loadMovies = async () => {
  if (loading.value) return

  try {
    loading.value = true
    error.value = null

    // Загружаем коллекцию пользователя для установки статуса isAdd
    await movieStore.loadMoviesCollection()

    // Загружаем первую страницу фильмов
    const fetchedMovies = await moviedbService.getMoviesByGenre(genreId.value, currentApiPage.value)

    if (fetchedMovies.length === 0) {
      hasMoreMovies.value = false
      movies.value = []
      return
    }

    // Устанавливаем статус isAdd для фильмов
    const moviesWithStatus = fetchedMovies.map((movie) => ({
      ...movie,
      isAdd: movieStore.moviesCollection.some((m) => m.id === movie.id),
    }))

    movies.value = moviesWithStatus
    currentApiPage.value = 2 // Следующая страница для loadMoreMovies

    // Проверяем, есть ли еще фильмы
    if (fetchedMovies.length < 20) {
      hasMoreMovies.value = false
    }

    // Активируем слушатель скролла только после успешной загрузки
    isScrollListenerActive.value = true

  } catch (err) {
    console.error('Ошибка при загрузке фильмов по жанру:', err)
    error.value = 'Не удалось загрузить фильмы. Попробуйте позже.'
    movies.value = []
    hasMoreMovies.value = false
  } finally {
    loading.value = false
  }
}

// Загрузка дополнительных фильмов
const loadMoreMovies = async () => {
  if (!hasMoreMovies.value || loadingMore.value) return

  try {
    loadingMore.value = true

    // Загружаем фильмы с текущей страницы API
    const fetchedMovies = await moviedbService.getMoviesByGenre(genreId.value, currentApiPage.value)

    if (fetchedMovies.length === 0) {
      hasMoreMovies.value = false
      return
    }

    // Устанавливаем статус isAdd для новых фильмов
    const moviesWithStatus = fetchedMovies.map((movie) => ({
      ...movie,
      isAdd: movieStore.moviesCollection.some((m) => m.id === movie.id),
    }))

    // Добавляем новые фильмы к существующим
    movies.value.push(...moviesWithStatus)

    // Увеличиваем номер страницы для следующего запроса
    currentApiPage.value++

    // Проверяем, есть ли еще фильмы (если пришло меньше 20, значит это последняя страница)
    if (fetchedMovies.length < 20) {
      hasMoreMovies.value = false
    }

  } catch (err) {
    console.error('Ошибка при загрузке дополнительных фильмов:', err)
    // Не показываем ошибку для дополнительной загрузки, просто останавливаем
    hasMoreMovies.value = false
  } finally {
    loadingMore.value = false
  }
}

// Возврат назад
const goBack = () => {
  router.back()
}

// Перезагрузка страницы
const retryLoad = () => {
  resetAndLoadMovies()
}

// Обновление статуса фильма в коллекции
const updateMovieStatus = (movieId: number, isAdd: boolean) => {
  const movieIndex = movies.value.findIndex(m => m.id === movieId)
  if (movieIndex !== -1) {
    movies.value[movieIndex].isAdd = isAdd
  }
}

onMounted(() => {
  // Загружаем фильмы при монтировании компонента
  if (genreId.value) {
    resetAndLoadMovies()
  }

  // Добавляем слушатель скролла
  window.addEventListener('scroll', handleScrollPage, { passive: true })
})

onUnmounted(() => {
  // Убираем слушатель при размонтировании
  window.removeEventListener('scroll', handleScrollPage)
  isScrollListenerActive.value = false
})
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <!-- Хедер с навигацией -->
    <div class="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              @click="goBack"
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
            <div>
              <h1 class="text-2xl sm:text-3xl font-bold text-white">{{ genreName }}</h1>
              <p class="text-gray-400 text-sm sm:text-base">
                {{ movies.length > 0 ? `${movies.length} фильмов найдено` : loading ? 'Загрузка...' : 'Нет фильмов' }}
              </p>
            </div>
          </div>

          <!-- Индикатор загрузки в хедере -->
          <div v-if="loading" class="flex items-center space-x-2 text-gray-400">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            <span class="text-sm">Загрузка...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Основной контент -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Состояние загрузки -->
      <div v-if="loading && movies.length === 0" class="flex flex-col items-center justify-center py-20">
        <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mb-6"></div>
        <p class="text-gray-400 text-lg">Загружаем фильмы жанра "{{ genreName }}"...</p>
      </div>

      <!-- Состояние ошибки -->
      <div v-else-if="error && movies.length === 0" class="flex flex-col items-center justify-center py-20">
        <div class="text-6xl mb-4">⚠️</div>
        <p class="text-red-400 text-lg mb-6 text-center max-w-md">{{ error }}</p>
        <button
          @click="retryLoad"
          class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
        >
          Попробовать снова
        </button>
      </div>

      <!-- Пустое состояние -->
      <div v-else-if="!loading && movies.length === 0" class="flex flex-col items-center justify-center py-20">
        <div class="text-6xl mb-4">🎬</div>
        <h2 class="text-xl font-semibold text-white mb-2">Фильмы не найдены</h2>
        <p class="text-gray-400 text-center max-w-md">
          К сожалению, в жанре "{{ genreName }}" пока нет доступных фильмов.
        </p>
      </div>

      <!-- Сетка фильмов -->
      <div v-else>
        <!-- Сетка карточек фильмов -->
        <div
          id="movies-grid"
          class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 mb-8"
        >
          <div
            v-for="movie in movies"
            :key="movie.id"
            class="transform transition-transform duration-200 hover:scale-105"
          >
            <AppGenreCard 
              :movie="movie" 
              @update-status="updateMovieStatus"
            />
          </div>
        </div>

        <!-- Индикатор загрузки дополнительных фильмов -->
        <div v-if="loadingMore" class="flex justify-center items-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mr-3"></div>
          <span class="text-gray-400">Загружаем еще фильмы...</span>
        </div>

        <!-- Сообщение о том, что больше фильмов нет -->
        <div v-else-if="!hasMoreMovies && movies.length > 0" class="text-center py-8">
          <p class="text-gray-400">Больше фильмов в этом жанре нет</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Плавные переходы для карточек */
.transform {
  transition: transform 0.2s ease-in-out;
}

/* Стилизация скроллбара */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #1f2937;
}

::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}
</style>