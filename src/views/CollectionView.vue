<script setup lang="ts">
import { useMovieStore } from '@/stores/movieStore'
import MovieGrid from '@/components/layout/AppGridMovie.vue'
import AppLoader from '@/components/common/AppLoader.vue'
import { onMounted, ref, computed } from 'vue'
import { getMoviesByGenre, getMoviesFromCollection } from '@/api/firebase'
import type { MovieGenres } from '@/types/Movie'
import { GENRES } from '@/constants/genres'

const movieStore = useMovieStore()
const isLoading = ref(false)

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

// Загрузка всех фильмов при монтировании компонента
onMounted(() => {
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
</script>

<template>
  <AppLoader v-if="isLoading" :isLoading="isLoading" />

  <div
    class="min-h-screen p-1 md:p-8 bg-gradient-to-br  from-slate-900 via-purple-900 to-slate-900 relative"
  >
  <div
      class="absolute top-80 left-30 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
    ></div>
    <div
      class="absolute top-10 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
      style="animation-delay: 2s"
    ></div>
    <div
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-pulse"
      style="animation-delay: 4s"
    ></div>
   
    <!-- Выпадающий список для выбора жанра -->
    <div  class="mb-6 flex flex-col items-center px-8 pt-8">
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
    <div
      v-if="!filteredMovies.length"
      class="from-purple-900/20 to-red-700/20 bg-gradient-to-br p-8 rounded-lg shadow-lg w-[90vw] lg:w-1/2 mx-auto mt-12 flex flex-col items-center justify-center"
    >
      <span
        class="bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent flex justify-center items-center text-4xl md:text-7xl font-semibold"
      >
        Фильмов нет
      </span>
      <p class="text-white/70 text-lg mt-4">
        Похоже, что в вашей коллекции нет фильмов. Добавьте фильмы, чтобы начать просмотр.
      </p>
      <router-link
        to="/search"
        class="mt-6 bg-gradient-to-br from-purple-600 to-indigo-800 hover:from-purple-700 hover:to-indigo-700 hover:scale-105 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
      >
        Перейти к поиску фильмов
      </router-link>
    </div>
    <!-- Сетка фильмов с фильтрацией -->

    <MovieGrid
    v-else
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
