<script setup lang="ts">
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules'
import { moviedbService } from '@/api/moviedb'
import { useMovieStore } from '@/stores/movieStore'
import { onMounted, ref, onUnmounted } from 'vue'
import AppModal from '@/components/common/AppModal.vue'
import { GENRES } from '@/constants/genres'
import AppGenres from '@/components/layout/AppGenres.vue'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'
import AppLoader from '@/components/common/AppLoader.vue'

import type { Movie } from '@/types/Movie'

const movieStore = useMovieStore()
const currentSlide = ref(0)
const slideProgress = ref(0)
const progressInterval = ref<number | null>(null)
const isLoading = ref(false)
const isOpen = ref(false)
const modalMovie = ref<Movie | null>(null)
const genres = ref([])

const watchTrailer = async (movieId: string) => {
  try {
    // Показываем индикатор загрузки (опционально)
    // setIsLoadingTrailer(true)

    const trailerUrl = await moviedbService.getMovieTrailer(movieId)

    if (trailerUrl) {
      // Открываем трейлер в новой вкладке
      window.open(trailerUrl, '_blank', 'noopener,noreferrer')
    } else {
      // Уведомляем пользователя
      alert('Трейлер для этого фильма не найден 😔')
      console.warn('Трейлер не найден для фильма с ID:', movieId)
    }
  } catch (error) {
    console.error('Ошибка при получении трейлера:', error)
    alert('Не удалось загрузить трейлер. Попробуйте позже.')
  } finally {
    // Скрываем индикатор загрузки (опционально)
    // setIsLoadingTrailer(false)
  }
}

const openModal = (movie: Movie) => {
  modalMovie.value = movie
  isOpen.value = true
}
const closeModal = () => {
  isOpen.value = false
}

const onSlideChange = (swiper: any) => {
  currentSlide.value = swiper.realIndex
  resetProgress()
}

const resetProgress = () => {
  slideProgress.value = 0
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }

  progressInterval.value = setInterval(() => {
    slideProgress.value += 2 // 2% каждые 100ms = 100% за 5 секунд
    if (slideProgress.value >= 100) {
      slideProgress.value = 0
    }
  }, 100)
}



onMounted(async () => {
  isLoading.value = true
 
  try {
    const response = await moviedbService.getPopularMovies()
    movieStore.popularMovies = response
    movieStore.updateMoviesStatusLocal()
    resetProgress()
  } catch (error) {
    console.error('Error fetching movies:', error)
  }
  movieStore.loadMoviesCollection()
  isLoading.value = false
})

onUnmounted(() => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }
})
</script>

<template>
  <Teleport to="body">
    <AppModal v-if="modalMovie" :is-open="isOpen" :movie="modalMovie" @close="closeModal" />
  </Teleport>
  <AppLoader v-if="isLoading" />
  <main v-else>
    <div class="relative h-screen overflow-hidden bg-black">
    
      <!-- Main Swiper -->
      <swiper
        :slides-per-view="1"
        :space-between="0"
        :speed="800"
        :autoplay="{
          delay: 5000,
          disableOnInteraction: false,
        }"
        :pagination="{
          clickable: true,
          dynamicBullets: true,
        }"
        :navigation="true"
        :loop="true"
        :effect="'fade'"
        :fade-effect="{
          crossFade: true,
        }"
        :modules="[Navigation, Pagination, Autoplay, EffectFade]"
        @slideChange="onSlideChange"
        class="movie-slider h-full"
      >
        <swiper-slide v-for="movie in movieStore.popularMovies" :key="movie.id" class="relative">
          <!-- Background Image with Gradient Overlay -->
          <div class="absolute inset-0">
            <img
              :src="`https://image.tmdb.org/t/p/original${movie.backdrop_path || movie.poster_path}`"
              :alt="movie.title"
              class="w-full h-full object-cover"
              loading="lazy"
            />
            <!-- Dark gradient overlay -->
            <div
              class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"
            ></div>
            <div
              class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"
            ></div>
          </div>

          <!-- Content -->
          <div class="relative z-10 h-full flex items-center">
            <div class="container mx-auto px-6 lg:px-12">
              <div class="max-w-3xl">
                <!-- Movie Title -->
                <h1
                  class="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight"
                >
                  {{ movie.title }}
                </h1>

                <!-- Movie Info -->
                <div class="flex items-center gap-4 mb-6 text-white/80">
                  <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                      />
                    </svg>
                    <span class="font-semibold">{{ movie.vote_average?.toFixed(1) }}</span>
                  </div>
                  <span class="text-white/60">|</span>
                  <span>{{ new Date(movie.release_date).getFullYear() }}</span>
                  <span class="text-white/60">|</span>
                  <span class="px-2 py-1 bg-white/20 rounded-full text-sm backdrop-blur">
                    {{ movie.genre_ids?.length ? 'Action' : 'Movie' }}
                  </span>
                </div>

                <!-- Description -->
                <p
                  class="text-lg md:text-xl text-white/90 mb-8 leading-relaxed max-w-2xl line-clamp-3"
                >
                  {{ movie.overview }}
                </p>

                <!-- Action Buttons -->
                <div class="flex items-center gap-4">
                  <button
                    @click="watchTrailer(movie.id.toString())"
                    class="bg-white text-black px-8 py-3 rounded-lg font-semibold text-lg hover:bg-white/90 transition-all duration-300 flex items-center gap-2 shadow-lg"
                  >
                    <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                        clip-rule="evenodd"
                      />
                    </svg>
                    Смотреть
                  </button>

                  <button
                    @click="openModal(movie)"
                    class="bg-white/20 backdrop-blur text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-white/30 transition-all duration-300 flex items-center gap-2 border border-white/30"
                  >
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Подробнее
                  </button>

                  <!-- <button
                    @click="toggleMovie(movie)"
                    :disabled="isLoadingMovie"
                    :class="[
                      'flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg',
                      'hover:scale-105 hover:shadow-xl active:scale-95',
                      movie.isAdd
                        ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600'
                        : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600',
                      isLoadingMovie ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                    ]"
                  >
                    <i
                      v-if="!isLoadingMovie"
                      :class="[
                        'pi transition-transform duration-300',
                        movie.isAdd ? 'pi-heart-fill text-white' : 'pi-heart',
                      ]"
                    ></i>
                    <i v-else class="pi pi-spin pi-spinner"></i>
                    <span>{{
                      isLoading ? 'Загрузка...' : movie.isAdd ? 'В коллекции' : 'Добавить'
                    }}</span>
                  </button> -->
                </div>
              </div>
            </div>
          </div>

          <!-- Movie Poster (Right Side) -->
          <div class="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:block">
            <div class="relative group">
              <img
                :src="`https://image.tmdb.org/t/p/w500${movie.poster_path}`"
                :alt="movie.title"
                class="w-80 h-auto rounded-2xl shadow-2xl transform group-hover:scale-105 transition-transform duration-500"
              />
              <div
                class="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
            </div>
          </div>
        </swiper-slide>
      </swiper>

      <!-- Progress Bar -->
      <div class="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
        <div
          class="h-full bg-white transition-all duration-100 ease-linear"
          :style="{ width: slideProgress + '%' }"
        ></div>
      </div>

      <!-- Slide Counter -->
      <div class="absolute top-6 right-6 z-20">
        <div class="bg-black/30 backdrop-blur rounded-full px-4 py-2 text-white font-medium">
          {{ currentSlide + 1 }} / {{ movieStore.popularMovies?.length || 0 }}
        </div>
      </div>
    </div>

   <div>
    <AppGenres />
   </div>
  </main>
</template>

<style scoped>
.movie-slider {
  --swiper-theme-color: #ffffff;
  --swiper-pagination-bullet-inactive-color: rgba(255, 255, 255, 0.5);
  --swiper-pagination-bullet-inactive-opacity: 0.5;
}

.movie-slider :deep(.swiper-pagination) {
  bottom: 60px !important;
}

.movie-slider :deep(.swiper-pagination-bullet) {
  width: 12px !important;
  height: 12px !important;
  background: rgba(255, 255, 255, 0.5) !important;
  opacity: 1 !important;
  transition: all 0.3s ease !important;
}

.movie-slider :deep(.swiper-pagination-bullet-active) {
  background: white !important;
  transform: scale(1.2) !important;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Custom scrollbar для webkit браузеров */
::-webkit-scrollbar {
  display: none;
}
</style>
