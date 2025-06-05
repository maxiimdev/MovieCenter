<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Movie } from '@/types/Movie'
import { GENRES } from '@/constants/genres'
import { addMovieToCollection, deleteMovieFromCollection } from '@/api/firebase'
import { useMovieStore } from '@/stores/movieStore'
import { moviedbService } from '@/api/moviedb'
import AppModal from '@/components/common/AppModal.vue'
import AppNotificationOpen from '@/components/common/AppNotificationOpen.vue'
import { useNotification } from '@/composables/useNotification'

const { isNotificationOpen, errorMessage, openNotification } = useNotification()

interface Props {
  movie: Movie
}

const props = defineProps<Props>()
const movieStore = useMovieStore()

// Реактивные переменные
const isLoading = ref(false)
const isHovered = ref(false)

const isOpen = ref(false)

const openModal = () => {
  isOpen.value = true
}
const closeModal = () => {
  isOpen.value = false
}

// Базовый URL для изображений TMDB
const posterUrl = computed(() => {
  return props.movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${props.movie.poster_path}`
    : 'https://via.placeholder.com/400x600?text=No+Poster'
})

const releaseYear = computed(() => {
  return props.movie.release_date ? new Date(props.movie.release_date).getFullYear() : 'Неизвестно'
})

const rating = computed(() => {
  return Math.round((props.movie.vote_average || 0) * 10) / 10
})

const ratingPercent = computed(() => {
  return Math.round((props.movie.vote_average || 0) * 10)
})

const ratingColor = computed(() => {
  const score = props.movie.vote_average || 0
  if (score >= 7) return 'text-green-400'
  if (score >= 6) return 'text-yellow-400'
  return 'text-red-400'
})

const genresText = computed(() => {
  return (
    props.movie.genre_ids
      ?.slice(0, 2)
      .map((id) => GENRES[id] || 'Неизвестный')
      .join(', ') || 'Жанр не указан'
  )
})

// Обрезка описания
const shortOverview = computed(() => {
  if (!props.movie.overview) return 'Описание отсутствует'
  return props.movie.overview.length > 100
    ? props.movie.overview.substring(0, 100) + '...'
    : props.movie.overview
})

const watchTrailer = async (movieId: string) => {
  try {
    const trailerUrl = await moviedbService.getMovieTrailer(movieId)

    if (trailerUrl) {
      window.open(trailerUrl, '_blank', 'noopener,noreferrer')
    } else {
      openNotification(`Трейлер не найден для фильма с ID: ${movieId}`)
    }
  } catch {
    openNotification(`Ошибка при получении трейлера`)
  }
}

const toggleMovie = async (movie: Movie) => {
  if (isLoading.value) return
  movieStore.updateMoviesStatusLocal()

  isLoading.value = true

  try {
    if (movie.isAdd) {
      await deleteMovieFromCollection(movie)
      movie.isAdd = false
    } else {
      await addMovieToCollection(movie)
      movie.isAdd = true
    }
    movieStore.loadMoviesCollection()
  } catch (error) {
    console.error('Ошибка при работе с коллекцией:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  await movieStore.loadMoviesCollection()
})
</script>

<template>
  <Teleport to="body">
    <AppModal :is-open="isOpen" :movie="movie" @close="closeModal" />
  </Teleport>
  <Teleport to="body">
    <AppNotificationOpen v-if="isNotificationOpen" :message="errorMessage" />
  </Teleport>
  <div
    class="group relative cursor-pointer bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-gray-700 hover:border-gray-600"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @click="openModal"
  >
    <!-- Постер фильма -->
    <div class="relative aspect-[2/3]">
      <img :src="posterUrl" :alt="movie.title" class="w-full h-full object-cover" loading="lazy" />

      <!-- Рейтинг -->
      <div
        class="absolute top-3 right-3 w-12 h-12 bg-black bg-opacity-80 backdrop-blur rounded-full flex items-center justify-center border-2 border-white/20"
      >
        <div class="text-center">
          <div :class="['text-xs font-bold', ratingColor]">{{ ratingPercent }}%</div>
        </div>
      </div>

      <!-- Оверлей при наведении -->
      <div
        class="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-70 transition-all duration-300 flex items-start py-5"
      >
        <div
          class="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-2 p-2"
        >
          <!-- Кнопка просмотра трейлера -->
          <button
            @click.stop="watchTrailer(movie.id.toString())"
            class="bg-white cursor-pointer text-black px-4 py-2 rounded-full font-semibold hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                clip-rule="evenodd"
              />
            </svg>
          </button>

          <!-- Кнопка добавления в коллекцию -->
          <button
            @click.stop="toggleMovie(movie)"
            :disabled="isLoading"
            :class="[
              'flex items-center space-x-2 px-4 py-2 rounded-full font-semibold transition-all duration-200',
              movie.isAdd
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white',
              isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
            ]"
          >
            <svg v-if="!isLoading" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                v-if="movie.isAdd"
                fill-rule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clip-rule="evenodd"
              />
              <path
                v-else
                fill-rule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clip-rule="evenodd"
              />
            </svg>
            <div
              v-else
              class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
            ></div>
          </button>

          <!-- кнопка дополнительно -->
          <button
            @click.stop="openModal"
            class="bg-gray-300 cursor-pointer text-black px-4 py-2 rounded-full font-semibold hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2"
          >
            <i class="pi pi-ellipsis-v"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Информация о фильме -->
    <div class="p-4 min-h-56 cursor-pointer">
      <!-- Название и год -->
      <div class="mb-3">
        <h3
          class="text-white font-bold text-lg leading-tight mb-1 line-clamp-2 group-hover:text-blue-400 transition-colors duration-200 cursor-pointer"
        >
          {{ movie.title }}
        </h3>
        <p class="text-gray-400 text-sm">{{ releaseYear }}</p>
      </div>

      <!-- Жанры -->
      <div class="flex flex-wrap gap-1 mb-3">
        <span
          v-for="genre in genresText.split(', ')"
          :key="genre"
          class="px-2 py-1 bg-white/10 backdrop-blur rounded-md text-xs text-white/80 border border-white/20"
        >
          {{ genre }}
        </span>
      </div>

      <!-- Описание -->
      <p class="text-gray-300 text-sm leading-relaxed mb-4 line-clamp-2">
        {{ shortOverview }}
      </p>

      <!-- Статистика -->
      <div class="flex items-center justify-between text-xs text-gray-400">
        <div class="flex items-center space-x-1">
          <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
            />
          </svg>
          <span>{{ rating }}/10</span>
        </div>

        <div class="flex items-center space-x-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
          <span>{{ movie.vote_count || 0 }}</span>
        </div>
      </div>
    </div>

    <!-- Эффект свечения при наведении -->
    <div
      class="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 transition-all duration-500 pointer-events-none"
    ></div>
  </div>
</template>

<style scoped>
/* Ограничение количества строк текста */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Адаптивность */
@media (max-width: 640px) {
  .group {
    max-width: 280px;
  }
}
</style>
