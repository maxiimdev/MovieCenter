<script setup lang="ts">
import { moviedbService } from '@/api/moviedb'
import AppGenreCard from '@/components/layout/AppGenreCard.vue'
import type { Movie } from '@/types/Movie'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GENRES } from '@/constants/genres'
import { useMovieStore } from '@/stores/movieStore'

// Получаем текущий маршрут и роутер
const route = useRoute()
const router = useRouter()
const movieStore = useMovieStore()

// Реактивные переменные
const movies = ref<Movie[]>([])
const loading = ref(true)
const loadingMore = ref(false)
const error = ref<string | null>(null)
const currentApiPage = ref(1)
const hasMoreMovies = ref(true)
const showScrollToTop = ref(false)

// Получаем ID из параметров маршрута
const genreId = computed(() => +route.params.id)

// Получаем название жанра
const genreName = computed(() => {
  return GENRES[genreId.value] || 'Неизвестный жанр'
})

// Обработчик прокрутки
const handleScroll = () => {
  showScrollToTop.value = window.scrollY > 300 // Показываем кнопку, если прокрутка > 300px
}

// Плавная прокрутка к началу
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}





// Функция для проверки прокрутки и подгрузки следующей страницы
const handleScrollPage = () => {
  const bottomOfWindow =
    window.innerHeight + window.scrollY >= document.documentElement.offsetHeight - 100
  if (bottomOfWindow) {
    currentApiPage.value++
    loadMoreMovies()
  }
}

// Загрузка фильмов (первая страница)
const loadMovies = async () => {
  try {
    loading.value = true
    error.value = null

    // Загружаем коллекцию пользователя для установки статуса isAdd
    await movieStore.loadMoviesCollection()

    // Сбрасываем состояние
    movies.value = []
    currentApiPage.value = 1
    hasMoreMovies.value = true

    // Загружаем первую страницу фильмов
    await loadMoreMovies()
  } catch (err) {
    console.error('Ошибка при загрузке фильмов по жанру:', err)
    error.value = 'Не удалось загрузить фильмы. Попробуйте позже.'
  } finally {
    loading.value = false
  }
}

// Загрузка дополнительных фильмов
const loadMoreMovies = async (num: number = 0) => {
  if (!hasMoreMovies.value || loadingMore.value) return

  try {
    loadingMore.value = true

    // Загружаем фильмы с текущей страницы API
    const fetchedMovies = await moviedbService.getMoviesByGenre(
      genreId.value,
      currentApiPage.value + num,
    )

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
    // Не показываем ошибку для дополнительной загрузки, просто логируем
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
  loadMovies()
}

onMounted(() => {
  loadMovies()
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('scroll', handleScrollPage)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('scroll', handleScrollPage)

})
</script>

<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <!-- Кнопка "Наверх" -->
    
    <button
      v-if="showScrollToTop"
      @click="scrollToTop"
      class="fixed bottom-6 right-6 p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-all duration-200 z-20"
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
    <!-- Хедер с навигацией -->
    <div class="sticky top-15 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 z-10">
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
                {{ movies.length > 0 ? `${movies.length} фильмов найдено` : 'Загрузка...' }}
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
      <div v-if="loading" class="flex flex-col items-center justify-center py-20">
        <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mb-6"></div>
        <p class="text-gray-400 text-lg">Загружаем фильмы жанра "{{ genreName }}"...</p>
      </div>

      <!-- Состояние ошибки -->
      <div v-else-if="error" class="flex flex-col items-center justify-center py-20">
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
      <div v-else-if="movies.length === 0" class="flex flex-col items-center justify-center py-20">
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
          class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-8"
        >
          <div
            v-for="movie in movies"
            :key="movie.id"
            class="transform transition-transform duration-200"
          >
            <AppGenreCard :movie="movie" />
          </div>
        </div>

        <!-- Кнопка "Показать еще" -->
        <div v-if="hasMoreMovies || loadingMore" class="flex justify-center mb-8">
          <button
            v-if="!loadingMore"
            @click="loadMoreMovies(1)"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
            <span>Показать еще</span>
          </button>

          <!-- Индикатор загрузки дополнительных фильмов -->
          <div v-else class="flex flex-col items-center space-y-3">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p class="text-gray-400 text-sm">Загружаем еще фильмы...</p>
          </div>
        </div>

        <!-- Сообщение о том, что все фильмы загружены -->
        <div v-if="!hasMoreMovies && !loading && movies.length > 0" class="text-center py-8">
          <div class="text-4xl mb-4">🎬</div>
          <p class="text-gray-400">Все фильмы жанра "{{ genreName }}" загружены</p>
          <p class="text-gray-500 text-sm mt-2">Всего найдено: {{ movies.length }} фильмов</p>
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

/* Адаптивность для мобильных устройств */
@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
}

@media (max-width: 480px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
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
