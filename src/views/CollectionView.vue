<script setup lang="ts">
import { useMovieStore } from '@/stores/movieStore'
import MovieGrid from '@/components/layout/AppGridMovie.vue'
import AppLoader from '@/components/common/AppLoader.vue'
import { onMounted, ref, computed, onUnmounted } from 'vue'
import { getMoviesByGenre, getMoviesFromCollection } from '@/api/firebase'
import type { MovieGenres } from '@/types/Movie'
import { GENRES } from '@/constants/genres'

const movieStore = useMovieStore()
const isLoading = ref(false)
const showScrollToTop = ref(false)

// Популярные жанры для выпадающего списка
const popularGenreIds = [28, 35, 18, 878, 27, 10749, 12, 16, 80, 14]
const selectedGenre = ref('')

// Создаем список жанров для select
const movieGenres = ref<MovieGenres[]>([])

// Инициализация жанров для выпадающего списка
popularGenreIds.forEach((id) => {
  movieGenres.value.push({
    id: id.toString(),
    name: GENRES[id],
    movies: [],
  })
})

// Вычисляемое свойство для фильтрации фильмов
const filteredMovies = computed(() => {
  // Получаем все добавленные фильмы
  const addedMovies = movieStore.moviesCollection.filter((movie) => movie.isAdd)

  // Если жанр не выбран, показываем все добавленные фильмы
  if (!selectedGenre.value) {
    return addedMovies
  }

  // Фильтруем по выбранному жанру
  const genreId = parseInt(selectedGenre.value, 10)
  return addedMovies.filter((movie) => movie.genre_ids && movie.genre_ids.includes(genreId))
})

// Функция загрузки фильмов по жанру (если нужна дополнительная логика)
const loadMoviesByGenre = async () => {
  if (!selectedGenre.value) return

  isLoading.value = true
  try {
    const genreId = parseInt(selectedGenre.value, 10)
    const movies = await getMoviesByGenre(genreId)
    console.log(`Найдено фильмов жанра ${GENRES[genreId]}:`, movies.length)
  } catch (error) {
    console.error('Ошибка при загрузке фильмов по жанру:', error)
  } finally {
    isLoading.value = false
  }
}

const handleScroll = () => {
  showScrollToTop.value = window.scrollY > 300 // Показываем кнопку, если прокрутка > 300px
}

// Плавная прокрутка к началу
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Загрузка всех фильмов при монтировании компонента
onMounted(() => {
  window.addEventListener('scroll', handleScroll)

  isLoading.value = true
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

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <AppLoader v-if="isLoading" />
  <button
    v-if="showScrollToTop"
    @click="scrollToTop"
    class="fixed bottom-6 right-6 p-3 rounded-full bg-pink-600 hover:bg-pink-700 text-white shadow-lg transition-all duration-200 z-20"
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
  <div
    class="min-h-screen md:p-8 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 relative"
  >
    <!-- Выпадающий список для выбора жанра -->
    <div class="mb-6 flex flex-col items-center px-8 pt-8">
      <select
        v-model="selectedGenre"
        @change="loadMoviesByGenre"
        class="w-full max-w-md bg-gray-800 border border-gray-700 rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
      >
        <option value="">Все жанры</option>
        <option v-for="genre in movieGenres" :key="genre.id" :value="genre.id">
          {{ genre.name }}
        </option>
      </select>

      <!-- Информация о количестве найденных фильмов -->
      <div class="mt-2 text-white/70 text-sm">
        <span v-if="!selectedGenre"> Показано все фильмы: {{ filteredMovies.length }} </span>
        <span v-else>
          Найдено фильмов жанра "{{ GENRES[parseInt(selectedGenre)] }}": {{ filteredMovies.length }}
        </span>
      </div>
    </div>

    <!-- Сетка фильмов с фильтрацией -->
    <MovieGrid
      :movies="filteredMovies"
      :emptyMessage="
        selectedGenre
          ? `Фильмы жанра '${GENRES[parseInt(selectedGenre)]}' не найдены`
          : 'Фильмы не найдены'
      "
      :showSearchLink="false"
      :isLoading="isLoading"
    />
  </div>
</template>
