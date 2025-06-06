<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { moviedbService } from '@/api/moviedb'
import { useNotification } from '@/composables/useNotification'

const { openNotification } = useNotification()

// Props для movieId и состояния модального окна
const props = defineProps<{
  isOpen: boolean
  movieId: string | number
}>()

// Emit для закрытия модального окна
// const emit = defineEmits<{
//   (e: 'close', closeModal: Function): void
// }>()

// Состояние для URL трейлера и загрузки
const trailerUrl = ref<string | null>(null)
const isLoading = ref(false)
const isVideoReady = ref(false)

// Функция для загрузки трейлера
const fetchTrailer = async (movieId: string | number) => {
  isLoading.value = true
  isVideoReady.value = false
  
  try {
    const url = await moviedbService.getMovieTrailer(movieId.toString())
    if (url) {
      const videoId = url.split('v=')[1]?.split('&')[0]
      if (videoId) {
        trailerUrl.value = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`
        // Имитируем готовность видео
        setTimeout(() => {
          isVideoReady.value = true
        }, 500)
      } else {
        openNotification(`Трейлер не найден для фильма с ID: ${movieId}`)
      }
    } else {
      openNotification(`Трейлер не найден для фильма с ID: ${movieId}`)
    }
  } catch {
    openNotification('Ошибка при получении трейлера')
  } finally {
    isLoading.value = false
  }
}

// Загружаем трейлер при открытии модального окна
watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      fetchTrailer(props.movieId)
      // Блокируем скролл страницы
      document.body.style.overflow = 'hidden'
    } else {
      trailerUrl.value = null
      isVideoReady.value = false
      // Восстанавливаем скролл страницы
      document.body.style.overflow = 'auto'
    }
  },
  { immediate: true }
)

// Функция закрытия модального окна
// const closeVideoModal = () => {
//   isOpenVideo.value = false
// }

// Закрытие по клику на backdrop
const handleBackdropClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    // closeModal()
  }
}

// Закрытие по Escape
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    // closeModal()
  }
}

// Обработчики событий клавиатуры
onMounted(() => {
  if (props.isOpen) {
    document.addEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = 'auto'
})

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      document.addEventListener('keydown', handleKeydown)
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  }
)
</script>

<template>
  <teleport to="body">
    <!-- Backdrop с анимацией -->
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
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      >
        <!-- Модальное окно с анимацией -->
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-90 translate-y-8"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-90 translate-y-8"
        >
          <div
            v-if="isOpen"
            @click.stop
            class="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl lg:rounded-3xl overflow-hidden shadow-2xl w-full max-w-5xl border border-white/10"
          >
            <!-- Декоративные элементы -->
            <div class="absolute inset-0 bg-gradient-to-r from-red-500/5 via-purple-500/5 to-blue-500/5 pointer-events-none"></div>
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500"></div>
            
            <!-- Кнопка закрытия -->
            <button
              
              class="absolute top-4 right-4 z-10 w-10 h-10 lg:w-12 lg:h-12 bg-black/50 backdrop-blur-sm text-white rounded-full hover:bg-black/70 transition-all duration-300 border border-white/20 hover:scale-110 flex items-center justify-center group"
            >
              <i class="pi pi-times text-lg group-hover:rotate-90 transition-transform duration-300"></i>
            </button>

            <!-- Заголовок -->
            <div class="relative z-10 px-6 py-4 lg:px-8 lg:py-6 border-b border-white/10">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 lg:w-10 lg:h-10 bg-red-600 rounded-full flex items-center justify-center">
                  <i class="pi pi-play text-white text-sm lg:text-base"></i>
                </div>
                <div>
                  <h2 class="text-xl lg:text-2xl font-bold text-white">Трейлер фильма</h2>
                  <p class="text-sm text-gray-400">YouTube Video</p>
                </div>
              </div>
            </div>

            <!-- Контент видео -->
            <div class="relative z-10 p-4 lg:p-6">
              <div class="relative w-full bg-black rounded-xl lg:rounded-2xl overflow-hidden shadow-inner">
                <!-- Loader -->
                <Transition
                  enter-active-class="transition-opacity duration-300"
                  leave-active-class="transition-opacity duration-300"
                  enter-from-class="opacity-0"
                  enter-to-class="opacity-100"
                  leave-from-class="opacity-100"
                  leave-to-class="opacity-0"
                >
                  <div
                    v-if="isLoading"
                    class="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-20"
                  >
                    <div class="w-16 h-16 lg:w-20 lg:h-20 mb-4">
                      <div class="w-full h-full border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin"></div>
                    </div>
                    <p class="text-white text-lg lg:text-xl font-medium mb-2">Загрузка трейлера...</p>
                    <p class="text-gray-400 text-sm">Пожалуйста, подождите</p>
                  </div>
                </Transition>

                <!-- YouTube iframe -->
                <Transition
                  enter-active-class="transition-all duration-500 ease-out"
                  enter-from-class="opacity-0 scale-95"
                  enter-to-class="opacity-100 scale-100"
                >
                  <div
                    v-if="trailerUrl && !isLoading"
                    class="relative w-full aspect-video"
                  >
                    <iframe
                      :src="trailerUrl"
                      title="Трейлер фильма"
                      class="w-full h-full border-0 rounded-xl lg:rounded-2xl"
                      allowfullscreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    ></iframe>
                    
                    <!-- Декоративная рамка -->
                    <div class="absolute inset-0 rounded-xl lg:rounded-2xl border-2 border-white/10 pointer-events-none"></div>
                  </div>
                </Transition>

                <!-- Сообщение об ошибке -->
                <div
                  v-if="!trailerUrl && !isLoading"
                  class="flex flex-col items-center justify-center py-16 lg:py-20 text-center"
                >
                  <div class="w-16 h-16 lg:w-20 lg:h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                    <i class="pi pi-exclamation-triangle text-red-400 text-2xl lg:text-3xl"></i>
                  </div>
                  <h3 class="text-white text-xl lg:text-2xl font-semibold mb-2">Трейлер недоступен</h3>
                  <p class="text-gray-400 text-sm lg:text-base max-w-md">
                    К сожалению, трейлер для этого фильма не найден или временно недоступен
                  </p>
                </div>
              </div>

              <!-- Дополнительная информация (только для десктопа) -->
              <div class="hidden lg:flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                <div class="flex items-center gap-4 text-sm text-gray-400">
                  <div class="flex items-center gap-2">
                    <i class="pi pi-youtube text-red-500"></i>
                    <span>YouTube</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i class="pi pi-shield-check text-green-500"></i>
                    <span>Безопасный просмотр</span>
                  </div>
                </div>
                <div class="text-sm text-gray-500">
                  Нажмите ESC для закрытия
                </div>
              </div>
            </div>

            <!-- Декоративная подсветка -->
            <div class="absolute inset-0 rounded-2xl lg:rounded-3xl border border-white/10 pointer-events-none"></div>
          </div>
        </Transition>
      </div>
    </Transition>
  </teleport>
</template>

<style scoped>
/* Кастомная анимация для loader */
@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
  }
  50% {
    box-shadow: 0 0 40px rgba(239, 68, 68, 0.6);
  }
}

.animate-spin {
  animation: spin 1s linear infinite, pulse-glow 2s ease-in-out infinite;
}

/* Улучшенные тени */
.shadow-2xl {
  box-shadow: 
    0 25px 50px -12px rgba(0, 0, 0, 0.8),
    0 0 0 1px rgba(255, 255, 255, 0.05);
}

/* Стили для мобильных устройств */
@media (max-width: 768px) {
  .aspect-video {
    aspect-ratio: 16 / 9;
    min-height: 200px;
  }
}

@media (max-width: 480px) {
  .aspect-video {
    min-height: 180px;
  }
}

/* Скрытие стандартных элементов управления YouTube на мобильных */
@media (max-width: 768px) {
  iframe {
    pointer-events: auto;
  }
}
</style>