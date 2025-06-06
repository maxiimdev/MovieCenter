<script setup lang="ts">
import type { Movie } from '@/types/Movie'
import { defineProps, defineEmits, type PropType, computed, watch } from 'vue'
import { GENRES } from '@/constants/genres'
import { addMovieToCollection, deleteMovieFromCollection } from '@/api/firebase'
import { ref } from 'vue'
import { moviedbService } from '@/api/moviedb'
import { useNotification } from '@/composables/useNotification'
import AppNotificationOpen from '@/components/common/AppNotificationOpen.vue'

const { isNotificationOpen, errorMessage, openNotification } = useNotification()

const isLoading = ref(false)

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  movie: {
    type: Object as PropType<Movie>,
    required: true,
  },
})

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

const emit = defineEmits(['close'])

const closeModal = () => {
  emit('close')
}

const isHovered = ref(false)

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

  isLoading.value = false
}

// Закрытие по клику на backdrop
const handleBackdropClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    closeModal()
  }
}

// Закрытие по Escape
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeModal()
  }
}

// Computed properties
const posterUrl = computed(() => {
  return props.movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${props.movie.poster_path}`
    : 'https://via.placeholder.com/400x600?text=No+Poster'
})

const backdropUrl = computed(() => {
  return props.movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${props.movie.backdrop_path}`
    : null
})

const genresText = computed(() => {
  return (
    props.movie.genre_ids?.map((id) => GENRES[id] || 'Неизвестный').join(', ') || 'Жанр не указан'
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

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      setTimeout(() => {
        const modal = document.querySelector('.fixed.inset-0') as HTMLElement
        if (modal) modal.focus()
      }, 0)
    }
  },
)
</script>

<template>
  <teleport to="body">
    <main
      v-if="isOpen"
      @click="closeModal"
      @mouseenter="isHovered = true"
      class="fixed inset-0 z-100 modal"
      @mouseleave="isHovered = false"
    >
      <div class="bg-white rounded-xl md:w-[30rem] w-[90vw] md:h-[15rem] p-8 relative" @click.stop>
        <!-- Backdrop с анимацией появления -->
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isOpen"
            @click="handleBackdropClick"
            @keydown="handleKeydown"
            tabindex="0"
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <!-- Модальное окно с анимацией -->
            <Transition
              enter-active-class="transition-all duration-300 ease-out"
              enter-from-class="opacity-0 scale-95 translate-y-4"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition-all duration-200 ease-in"
              leave-from-class="opacity-100 scale-100 translate-y-0"
              leave-to-class="opacity-0 scale-95 translate-y-4"
            >
              <div
                v-if="isOpen"
                class="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl overflow-hidden shadow-3xl w-full max-h-[90vh] border border-white/10"
              >
                <!-- Background Image with Overlay -->
                <div v-if="backdropUrl" class="absolute inset-0 opacity-20">
                  <img :src="backdropUrl" :alt="movie.title" class="w-full h-full object-cover" />
                  <div
                    class="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-gray-900/20"
                  ></div>
                </div>
                <AppNotificationOpen v-if="isNotificationOpen" :message="errorMessage" />

                <!-- Кнопка закрытия -->
                <button
                  @click="closeModal"
                  class="absolute top-6 right-6 z-20 w-12 h-12 bg-white/10 backdrop-blur text-white rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20 hover:scale-105"
                >
                  <i class="pi pi-times"></i>
                </button>

                <!-- Hover Glow Effect -->
                <div
                  class="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 pointer-events-none"
                ></div>

                <!-- Контент модального окна -->
                <div class="relative z-10 p-8 overflow-y-auto max-h-[90vh] modal">
                  <!-- Header with Poster and Info -->
                  <div class="flex flex-col lg:flex-row gap-8 mb-8">
                    <!-- Poster -->
                    <div class="relative flex-shrink-0 mx-auto lg:mx-0">
                      <div
                        class="w-64 h-96 rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/20"
                      >
                        <img
                          :src="posterUrl"
                          :alt="`Постер фильма ${movie.title}`"
                          class="w-full h-full object-cover"
                        />
                      </div>

                      <!-- Rating Badge -->
                      <div
                        class="absolute -top-4 -left-4 sm:-right-4 w-16 h-16 bg-gray-900/90 backdrop-blur rounded-full flex items-center justify-center border-2 border-white/30 shadow-xl"
                      >
                        <div class="text-center">
                          <div :class="['text-sm font-bold', ratingColor]">
                            {{ ratingPercent }}%
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Movie Info -->
                    <div class="flex-1 min-w-0">
                      <!-- Title -->
                      <h1 class="text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                        {{ movie.title }}
                      </h1>

                      <!-- Original Title -->
                      <h2
                        v-if="movie.original_title !== movie.title"
                        class="text-xl text-gray-400 mb-6 italic"
                      >
                        {{ movie.original_title }}
                      </h2>

                      <!-- Release Date & Language -->
                      <div class="flex flex-wrap items-center gap-6 mb-6 text-gray-300">
                        <div
                          class="flex items-center gap-2 bg-white/10 backdrop-blur rounded-lg px-4 py-2 border border-white/20"
                        >
                          <i class="pi pi-calendar text-blue-400"></i>
                          <span class="font-medium">{{ formatDate }}</span>
                        </div>
                        <div
                          class="flex items-center gap-2 bg-white/10 backdrop-blur rounded-lg px-4 py-2 border border-white/20"
                        >
                          <i class="pi pi-globe text-green-400"></i>
                          <span class="uppercase font-medium">{{ movie.original_language }}</span>
                        </div>
                      </div>

                      <!-- Genres -->
                      <div class="mb-8">
                        <h3
                          class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3"
                        >
                          Жанры
                        </h3>
                        <div class="flex flex-wrap gap-3">
                          <span
                            v-for="genre in genresText.split(', ')"
                            :key="genre"
                            class="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur rounded-full text-sm text-white border border-white/30 font-medium"
                          >
                            {{ genre }}
                          </span>
                        </div>
                      </div>

                      <!-- Stats Grid -->
                      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div
                          class="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                        >
                          <div class="flex items-center gap-3 text-yellow-400 mb-2">
                            <i class="pi pi-star-fill text-xl"></i>
                            <span class="font-semibold">Рейтинг</span>
                          </div>
                          <div class="text-white text-2xl font-bold">
                            {{ movie.vote_average?.toFixed(1) || 'N/A' }}
                            <span class="text-sm text-gray-400 font-normal">/10</span>
                          </div>
                          <div class="text-xs text-gray-400 mt-1">
                            {{ movie.vote_count || 0 }} голосов
                          </div>
                        </div>

                        <div
                          class="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                        >
                          <div class="flex items-center gap-3 text-pink-400 mb-2">
                            <i class="pi pi-heart text-xl"></i>
                            <span class="font-semibold">Популярность</span>
                          </div>
                          <div class="text-white text-2xl font-bold">
                            {{ Math.round(movie.popularity || 0) }}
                          </div>
                          <div class="text-xs text-gray-400 mt-1">рейтинг популярности</div>
                        </div>

                        <div
                          class="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
                        >
                          <div class="flex items-center gap-3 text-green-400 mb-2">
                            <i class="pi pi-users text-xl"></i>
                            <span class="font-semibold">Для взрослых</span>
                          </div>
                          <div class="text-white text-2xl font-bold">
                            {{ movie.adult ? '18+' : 'PG' }}
                          </div>
                          <div class="text-xs text-gray-400 mt-1">возрастной рейтинг</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Description -->
                  <div class="mb-8">
                    <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                      Описание
                    </h3>
                    <div class="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
                      <p class="text-gray-300 text-lg leading-relaxed">
                        {{ movie.overview || 'Описание недоступно' }}
                      </p>
                    </div>
                  </div>

                  <!-- Action Buttons -->
                  <div
                    class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/20"
                  >
                    <div class="flex flex-wrap gap-4">
                      <!-- Watch Button -->

                      <!-- Add to Collection Button -->
                      <button
                        @click="toggleMovie(props.movie)"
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
                      <button
                        @click="watchTrailer(movie.id.toString())"
                        class="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur text-white rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 border border-white/20 hover:scale-105 shadow-lg"
                      >
                        <i class="pi pi-play"></i>
                        <span>Смотреть</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Border Glow -->
                <div
                  class="absolute inset-0 rounded-3xl border border-white/20 pointer-events-none"
                ></div>
              </div>
            </Transition>
          </div>
        </Transition>
      </div>
    </main>
  </teleport>
</template>

<style scoped>
/* Кастомные стили для скроллбара */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: transparent;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.shadow-3xl {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8);
}
</style>
