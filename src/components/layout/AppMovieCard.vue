<script setup lang="ts">
import { computed } from 'vue'
import type { Movie } from '@/types/Movie'
import { useUserStore } from '@/stores/userStore'
import { GENRES } from '@/constants/genres'
import { ref } from 'vue'
import { addMovieToCollection } from '@/api/firebase'

const props = defineProps({
  movie: {
    type: Object as () => Movie,
    required: true,
  },
})

const addMovie = (movie: Movie) => {
  addMovieToCollection(movie)
    .then(() => {
      console.log('Фильм добавлен в коллекцию')
    })
    .catch((error) => {
      console.error('Ошибка при добавлении фильма:', error)
    })
}


const userStore = useUserStore()
const isLiked = ref<boolean>(false)




// Вычисляемые свойства
const posterUrl = computed(() => {
  return props.movie.poster_path
    ? `https://image.tmdb.org/t/p/w300${props.movie.poster_path}`
    : 'https://via.placeholder.com/300x450?text=No+Poster'
})

const genresText = computed(() => {
  return props.movie.genre_ids.map((id) => GENRES[id] || 'Неизвестный').join(', ')
})
</script>

<template>
  <div
    class="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
  >
    <img :src="posterUrl" :alt="`Постер фильма ${movie.title}`" class="w-full h-96" />

    <div class="p-4 flex flex-col gap-3">
      <h2 class="text-xl font-bold text-gray-800 line-clamp-1">{{ movie.title }}</h2>
      <p class="text-gray-600 text-sm line-clamp-3">{{ movie.overview }}</p>
      <p class="text-gray-500 text-sm">Дата выхода: {{ movie.release_date }}</p>
      <p class="text-gray-500 text-sm">Рейтинг: {{ movie.vote_average.toFixed(1) }} / 10</p>
      <p class="text-gray-500 text-sm">Популярность: {{ Math.round(movie.popularity) }}</p>
      <p class="text-gray-500 text-sm">Язык: {{ movie.original_language }}</p>
      <p class="text-gray-500 text-sm">Жанры: {{ genresText }}</p>

      <div class="flex gap-2">
        <button
          @click="addMovie(movie)"
          class="flex items-center gap-2 bg-blue-500 text-white py-2 px-4 rounded-full hover:bg-blue-600 transition-colors"
          :disabled="!userStore.isAuthenticated"
        >
          <i :class="['pi', isLiked ? 'pi-heart-fill' : 'pi-heart']"></i>
          <span>{{ isLiked ? 'Добавлено' : 'Добавить' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
