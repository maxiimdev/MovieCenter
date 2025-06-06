<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Movie } from '@/types/Movie'
import { GENRES } from '@/constants/genres'
import { addMovieToCollection, deleteMovieFromCollection } from '@/api/firebase'
import AppModal from '../common/AppModal.vue'
import { useMovieStore } from '@/stores/movieStore'
import { moviedbService } from '@/api/moviedb'
import { useNotification } from '@/composables/useNotification'
import AppNotificationOpen from '../common/AppNotificationOpen.vue'

const { isNotificationOpen, errorMessage, openNotification } = useNotification()

const movieStore = useMovieStore()

const props = defineProps({
  movie: {
    type: Object as () => Movie,
    required: true,
  },
})

const isLoading = ref(false)
const isHovered = ref(false)
const isOpen = ref(false)

const openModal = () => {
  isOpen.value = true
}
const closeModal = () => {
  isOpen.value = false
}

const watchTrailer = async (movieId: string) => {
  try {
    const trailerUrl = await moviedbService.getMovieTrailer(movieId)
    if (trailerUrl) {
      const validUrl = trailerUrl.startsWith('https://') ? trailerUrl : `https://${trailerUrl}`
      const newWindow = window.open(validUrl, '_blank', 'noopener,noreferrer')
      if (!newWindow) {
        openNotification('Всплывающее окно заблокировано. Разрешите всплывающие окна в настройках браузера.')
      }
    } else {
      openNotification(`Трейлер не найден для фильма с ID: ${movieId}`)
    }
  } catch  {
    openNotification(`Ошибка при получении трейлера`)
  }
}

const toggleMovie = async (movie: Movie) => {
  if (isLoading.value) return

  isLoading.value = true

  if (movie.isAdd) {
    try {
      await deleteMovieFromCollection(movie)
      movie.isAdd = false
    } catch (error) {
      console.error('Ошибка при удалении фильма:', error)
    }
  } else {
    try {
      await addMovieToCollection(movie)
      movie.isAdd = true
    } catch (error) {
      console.error('Ошибка при добавлении фильма:', error)
    }
  }

  movieStore.loadMoviesCollection()

  isLoading.value = false
}

// Computed properties
const posterUrl = computed(() => {
  return props.movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${props.movie.poster_path}`
    : 'https://via.placeholder.com/400x600?text=No+Poster'
})

const backdropUrl = computed(() => {
  return props.movie ? `https://image.tmdb.org/t/p/w780${props.movie.backdrop_path}` : null
})

const genresText = computed(() => {
  return (
    props.movie.genre_ids
      ?.slice(0, 2) // Показываем только первые 2 жанра
      .map((id) => GENRES[id] || 'Неизвестный')
      .join(', ') || 'Жанр не указан'
  )
})

const ratingColor = computed(() => {
  const rating = props.movie.vote_average
  if (rating >= 8) return 'text-green-400'
  if (rating >= 6) return 'text-yellow-400'
  return 'text-red-400'
})

const ratingPercent = computed(() => {
  return Math.round(props.movie.vote_average * 10)
})

const formatDate = computed(() => {
  if (!props.movie.release_date) return 'Дата не указана'
  return new Date(props.movie.release_date).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})
</script>

<template>
  <Teleport to="body">
    <AppModal :is-open="isOpen" :movie="movie" @close="closeModal" />
  </Teleport>

  <AppNotificationOpen v-if="isNotificationOpen" :message="errorMessage" />

  <main>
    <div
    @click="openModal"
      class="group relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-[1.02] hover:-translate-y-2 w-full max-w-7xl mx-auto"
    >
      <!-- Background Image with Overlay -->
      <div
        v-if="backdropUrl"
        class="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500"
      >
        <img :src="backdropUrl" :alt="movie.title" class="w-full h-full object-cover" />
        <div
          class="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent"
        ></div>
      </div>

      <!-- Main Content -->
      <div class="relative z-10 p-3 sm:p-6">
        <!-- Mobile Horizontal Layout -->
        <div class="block sm:hidden">
          <div class="flex gap-3 mb-3">
            <!-- Mobile Poster -->
            <div class="relative flex-shrink-0 group/poster">
              <div
                class="w-20 h-28 rounded-lg overflow-hidden shadow-lg ring-1 ring-white/10 group-hover:ring-white/20 transition-all duration-300"
              >
                <img
                  :src="posterUrl"
                  :alt="`Постер фильма ${movie.title}`"
                  class="w-full h-full object-cover group-hover/poster:scale-105 transition-transform duration-300"
                />
              </div>

              <!-- Mobile Rating Badge -->
              <div
                class="absolute -top-2 -right-2 w-8 h-8 bg-gray-900/90 backdrop-blur rounded-full flex items-center justify-center border border-white/20"
              >
                <div :class="['text-[10px] font-bold', ratingColor]">{{ ratingPercent }}%</div>
              </div>
            </div>

            <!-- Mobile Movie Info -->
            <div class=" min-w-0">
              <!-- Mobile Title -->
              <h2
                class="text-base font-bold text-white mb-1 line-clamp-2 group-hover:text-blue-300 transition-colors duration-300"
              >
                {{ movie.title }}
              </h2>

              <!-- Mobile Meta Info -->
              <div class="flex gap-3 mb-2 text-gray-400 text-xs">
                <div class="flex items-center gap-1">
                  <i class="pi pi-calendar text-blue-400 text-[10px]"></i>
                  <span>{{ new Date(movie.release_date).getFullYear() || 'N/A' }}</span>
                </div>
                <div class="flex items-center gap-1">
                  <i class="pi pi-star-fill text-yellow-400 text-[10px]"></i>
                  <span>{{ movie.vote_average?.toFixed(1) || 'N/A' }}</span>
                </div>
              </div>

              <!-- Mobile Genres -->
              <div class="flex flex-wrap gap-1 mb-2">
                <span
                  v-for="genre in genresText.split(', ').slice(0, 2)"
                  :key="genre"
                  class="px-2 py-0.5 bg-white/10 backdrop-blur rounded-full text-[10px] text-white/80 border border-white/20"
                >
                  {{ genre }}
                </span>
              </div>

              <!-- Mobile Description -->
              <p class="text-gray-300 text-xs leading-tight line-clamp-2 mb-2">
                {{ movie.overview || 'Описание недоступно' }}
              </p>
            </div>
          </div>

          <!-- Mobile Action Buttons -->
          <div class="flex gap-2  ">
            <!-- Mobile Add Button -->
            <button
              @click.stop="toggleMovie(movie)"
              :disabled="isLoading"
              :class="[
                'flex items-center gap-1 px-3 py-2 rounded-lg font-medium transition-all duration-300 text-xs ',
                'hover:scale-105 active:scale-95',
                movie.isAdd
                  ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                  : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white',
                isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
              ]"
            >
              <i
                v-if="!isLoading"
                :class="[
                  'pi text-xs',
                  movie.isAdd ? 'pi-heart-fill text-white' : 'pi-heart',
                ]"
              ></i>
              <i v-else class="pi pi-spin pi-spinner text-xs"></i>
              <span class="hidden md:block">{{ isLoading ? 'Загрузка...' : movie.isAdd ? 'В коллекции' : 'Добавить' }}</span>
            </button>

            <!-- Mobile Trailer Button -->
            <button
              @click.stop="watchTrailer(movie.id.toString())"
              class="flex items-center justify-center gap-1 px-3 py-2 bg-white/10 backdrop-blur text-white rounded-lg font-medium hover:bg-white/20 transition-all duration-300 border border-white/20 text-xs"
            >
              <i class="pi pi-play text-xs"></i>
              <span class="hidden md:block">Трейлер</span>
            </button>

            <!-- Mobile More Button -->
            <button
              @click.stop="openModal"
              class="w-8 h-8 bg-white/10 backdrop-blur text-white rounded-lg hover:bg-white/20 transition-all duration-300 border border-white/20 flex items-center justify-center"
            >
              <i class="pi pi-ellipsis-v text-xs"></i>
            </button>
          </div>
        </div>

        <!-- Desktop Layout (unchanged) -->
        <div class="hidden sm:block">
          <!-- Header with Poster and Info -->
          <div class="flex flex-row gap-6 mb-6">
            <!-- Poster -->
            <div class="relative flex-shrink-0 group/poster">
              <div
                class="w-32 h-48 rounded-xl overflow-hidden shadow-xl ring-2 ring-white/10 group-hover:ring-white/20 transition-all duration-300"
              >
                <img
                  :src="posterUrl"
                  :alt="`Постер фильма ${movie.title}`"
                  class="w-full h-full object-cover group-hover/poster:scale-110 transition-transform duration-500"
                />
              </div>

              <!-- Rating Badge -->
              <div
                class="absolute -top-3 -right-3 w-12 h-12 bg-gray-900/90 backdrop-blur rounded-full flex items-center justify-center border-2 border-white/20"
              >
                <div class="text-center">
                  <div :class="['text-xs font-bold', ratingColor]">{{ ratingPercent }}%</div>
                </div>
              </div>
            </div>

            <!-- Movie Info -->
            <div class="flex-1 min-w-0">
              <!-- Title -->
              <h2
                class="text-2xl font-bold text-white mb-2 line-clamp-2 group-hover:text-blue-300 transition-colors duration-300"
              >
                {{ movie.title }}
              </h2>

              <!-- Release Date & Language -->
              <div
                class="flex flex-wrap items-center gap-4 mb-3 text-gray-400 text-sm"
              >
                <div class="flex items-center gap-1">
                  <i class="pi pi-calendar text-blue-400"></i>
                  <span>{{ formatDate }}</span>
                </div>
                <div class="flex items-center gap-1">
                  <i class="pi pi-globe text-green-400"></i>
                  <span class="uppercase">{{ movie.original_language }}</span>
                </div>
              </div>

              <!-- Genres -->
              <div class="flex flex-wrap gap-2 mb-4">
                <span
                  v-for="genre in genresText.split(', ')"
                  :key="genre"
                  class="px-3 py-1 bg-white/10 backdrop-blur rounded-full text-xs text-white/80 border border-white/20"
                >
                  {{ genre }}
                </span>
              </div>

              <!-- Stats -->
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div class="bg-white/5 backdrop-blur rounded-lg p-3 border border-white/10">
                  <div class="flex items-center gap-2 text-yellow-400 mb-1">
                    <i class="pi pi-star-fill"></i>
                    <span class="font-semibold">Рейтинг</span>
                  </div>
                  <div class="text-white text-lg font-bold">
                    {{ movie.vote_average?.toFixed(1) || 'N/A' }} / 10
                  </div>
                </div>

                <div class="bg-white/5 backdrop-blur rounded-lg p-3 border border-white/10">
                  <div class="flex items-center gap-2 text-pink-400 mb-1">
                    <i class="pi pi-heart"></i>
                    <span class="font-semibold">Популярность</span>
                  </div>
                  <div class="text-white text-lg font-bold">
                    {{ Math.round(movie.popularity || 0) }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="mb-6">
            <p
              class="text-gray-300 text-sm leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300"
            >
              {{ movie.overview || 'Описание недоступно' }}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-wrap gap-3">
              <!-- Add to Collection Button -->
              <button
                @click.stop="toggleMovie(movie)"
                :disabled="isLoading"
                :class="[
                  'flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg',
                  'hover:scale-105 hover:shadow-xl active:scale-95',
                  movie.isAdd
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600'
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600',
                  isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                ]"
              >
                <i
                  v-if="!isLoading"
                  :class="[
                    'pi transition-transform duration-300',
                    movie.isAdd ? 'pi-heart-fill text-white' : 'pi-heart',
                    isHovered ? 'scale-110' : '',
                  ]"
                ></i>
                <i v-else class="pi pi-spin pi-spinner"></i>
                <span>{{
                  isLoading ? 'Загрузка...' : movie.isAdd ? 'В коллекции' : 'Добавить'
                }}</span>
              </button>

              <!-- Watch Trailer Button -->
              <button
                @click.stop="watchTrailer(movie.id.toString())"
                class="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur text-white rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 border border-white/20 hover:scale-105 shadow-lg"
              >
                <i class="pi pi-play"></i>
                <span>Смотреть</span>
              </button>

              <!-- More Options Button -->
              <button
                @click.stop="openModal"
                class="w-12 h-12 bg-white/10 backdrop-blur text-white rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20 hover:scale-105"
              >
                <i class="pi pi-ellipsis-v"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Hover Glow Effect -->
      <div
        class="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/20 group-hover:via-purple-500/20 group-hover:to-pink-500/20 transition-all duration-500 pointer-events-none"
      ></div>

      <!-- Border Glow -->
      <div
        class="absolute inset-0 rounded-2xl border border-white/10 group-hover:border-white/30 transition-all duration-500 pointer-events-none"
      ></div>
    </div>
  </main>
</template>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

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

.group:hover .line-clamp-3 {
  -webkit-line-clamp: unset;
  display: block;
}

.shadow-3xl {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

/* Custom animations */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.pi-spin {
  animation: spin 1s linear infinite;
}

/* Ensure buttons don't overflow on small screens */
button {
  min-width: fit-content;
}
</style>