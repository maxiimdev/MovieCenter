<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'
import { getAuth, signOut } from 'firebase/auth'
import { useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movieStore'
import { computed, onMounted, ref } from 'vue'
import type { Movie } from '@/types/Movie'
import { GENRES } from '@/constants/genres'

const movieStore = useMovieStore()
const router = useRouter()
const userStore = useUserStore()
const isLoading = ref(true)

const signOutMethod = async (): Promise<void> => {
  await signOut(getAuth())
  userStore.userId = ''
  router.push('/auth')
}

// Вычисляемые свойства для статистики
const favoriteGenre = computed(() => {
  if (!movieStore.moviesCollection || movieStore.moviesCollection.length === 0) {
    return 'Не определен'
  }

  const genreCounts: Record<number, number> = {}

  movieStore.moviesCollection.forEach((movie: Movie) => {
    if (movie.genre_ids) {
      movie.genre_ids.forEach((genreId: number) => {
        genreCounts[genreId] = (genreCounts[genreId] || 0) + 1
      })
    }
  })

  if (Object.keys(genreCounts).length === 0) {
    return 'Не определен'
  }

  const mostPopularGenreId = Object.keys(genreCounts).reduce((a, b) =>
    genreCounts[Number(a)] > genreCounts[Number(b)] ? a : b,
  )

  return GENRES[Number(mostPopularGenreId)] || 'Неизвестный жанр'
})

const averageRating = computed(() => {
  if (!movieStore.moviesCollection || movieStore.moviesCollection.length === 0) {
    return '0.0'
  }

  const ratings = movieStore.moviesCollection
    .filter((movie: Movie) => movie.vote_average && movie.vote_average > 0)
    .map((movie: Movie) => movie.vote_average)

  if (ratings.length === 0) {
    return '0.0'
  }

  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
  return average.toFixed(1)
})

const topGenres = computed(() => {
  if (!movieStore.moviesCollection || movieStore.moviesCollection.length === 0) {
    return []
  }

  const genreCounts: Record<number, number> = {}

  movieStore.moviesCollection.forEach((movie: Movie) => {
    if (movie.genre_ids) {
      movie.genre_ids.forEach((genreId: number) => {
        genreCounts[genreId] = (genreCounts[genreId] || 0) + 1
      })
    }
  })

  return Object.entries(genreCounts)
    .map(([genreId, count]) => ({
      name: GENRES[Number(genreId)] || 'Неизвестный',
      count,
      percentage: Math.round((count / movieStore.moviesCollection.length) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

const registrationDate = computed(() => {
  const auth = getAuth()
  const user = auth.currentUser

  if (user && user.metadata.creationTime) {
    return new Date(user.metadata.creationTime)
  }

  return new Date('2025-12-05') // fallback
})

const formattedRegistrationDate = computed(() => {
  return registrationDate.value.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
})

const accountAge = computed(() => {
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - registrationDate.value.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 30) {
    return `${diffDays} дн.`
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30)
    return `${months} мес.`
  } else {
    const years = Math.floor(diffDays / 365)
    return `${years} г.`
  }
})

const collectionStatus = computed(() => {
  const count = movieStore.moviesCollection?.length || 0
  if (count === 0)
    return {
      text: 'Новичок',
      color: 'text-slate-400',
      icon: 'pi-star',
      bgColor: 'bg-slate-100',
      ringColor: 'slate-200/30',
    }
  if (count < 10)
    return {
      text: 'Любитель',
      color: 'text-emerald-600',
      icon: 'pi-heart',
      bgColor: 'bg-emerald-50',
      ringColor: 'emerald-200/30',
    }
  if (count < 25)
    return {
      text: 'Коллекционер',
      color: 'text-violet-600',
      icon: 'pi-bookmark',
      bgColor: 'bg-violet-50',
      ringColor: 'violet-200/30',
    }
  if (count < 50)
    return {
      text: 'Эксперт',
      color: 'text-amber-600',
      icon: 'pi-crown',
      bgColor: 'bg-amber-50/30',
      ringColor: 'amber-300/30',
    }
  return {
    text: 'Киноман',
    color: 'text-rose-600',
    icon: 'pi-star-fill',
    bgColor: 'bg-rose-50',
    ringColor: 'rose-200/30',
  }
})

onMounted(async () => {
  try {
    await movieStore.loadMoviesCollection()
  } catch (error) {
    console.error('Ошибка загрузки данных профиля:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div
    class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 py-8 px-4 relative overflow-hidden"
  >
    <!-- Декоративные элементы фона -->
    <div class="absolute inset-0 overflow-hidden">
      <div
        class="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"
      ></div>
      <div
        class="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"
      ></div>
      <div
        class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"
      ></div>
    </div>

    <div class="max-w-6xl mx-auto relative z-10">
      <!-- Загрузка -->
      <div v-if="isLoading" class="flex justify-center items-center h-64">
        <div class="relative">
          <div class="animate-spin rounded-full h-16 w-16 border-4 border-purple-200"></div>
          <div
            class="animate-spin rounded-full h-16 w-16 border-4 border-pink-500 border-t-transparent absolute top-0 left-0 animate-pulse"
          ></div>
        </div>
      </div>

      <!-- Основной контент -->
      <div v-else class="space-y-8">
        <!-- Заголовок -->
        <div class="text-center mb-12">
          <h1
            class="text-5xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent mb-4"
          >
            Личный кабинет
          </h1>
          <p class="text-purple-200 text-lg">Ваша статистика и достижения в мире кино</p>
        </div>

        <!-- Основная информация -->
        <div
          class="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl sm:p-8 p-5 border border-white/20 hover:shadow-purple-500/20 transition-all duration-500"
        >
          <div class="flex items-center gap-10 mb-8">
            <div
              class="min-w-14 max-w-20 min-h-16 max-h-20 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <i class="pi pi-user text-white text-3xl"></i>
            </div>
            <div>
              <h2 class="text-3xl font-bold text-white mb-2">Пользователь</h2>
              <p class="text-purple-200 text-lg truncate max-w-52">{{ userStore.userId }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <!-- ID пользователя -->
            <div
              class="backdrop-blur-md bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 border border-blue-300/30 hover:border-blue-300/50 transition-all duration-300 hover:scale-105"
            >
              <div class="flex items-center gap-3 mb-3">
                <i class="pi pi-id-card text-cyan-400 text-2xl"></i>
                <span class="text-blue-200 text-sm font-medium">ID пользователя</span>
              </div>
              <p class="font-bold text-white truncate text-lg">{{ userStore.userId }}</p>
            </div>

            <!-- Дата регистрации -->
            <div
              class="backdrop-blur-md bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl p-6 border border-emerald-300/30 hover:border-emerald-300/50 transition-all duration-300 hover:scale-105"
            >
              <div class="flex items-center gap-3 mb-3">
                <i class="pi pi-calendar text-teal-400 text-2xl"></i>
                <span class="text-emerald-200 text-sm font-medium">Регистрация</span>
              </div>
              <p class="font-bold text-white text-lg">{{ formattedRegistrationDate }}</p>
            </div>

            <!-- Возраст аккаунта -->
            <div
              class="backdrop-blur-md bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-2xl p-6 border border-violet-300/30 hover:border-violet-300/50 transition-all duration-300 hover:scale-105"
            >
              <div class="flex items-center gap-3 mb-3">
                <i class="pi pi-clock text-purple-400 text-2xl"></i>
                <span class="text-violet-200 text-sm font-medium">Стаж</span>
              </div>
              <p class="font-bold text-white text-lg">{{ accountAge }}</p>
            </div>

            <!-- Статус -->
            <div
              :class="[
                'backdrop-blur-md rounded-2xl p-6 border transition-all duration-300 hover:scale-105',
                collectionStatus.bgColor,
                `border-${collectionStatus.ringColor}`,
              ]"
            >
              <div class="flex items-center gap-3 mb-3">
                <i :class="['pi', collectionStatus.icon, collectionStatus.color, 'text-2xl']"></i>
                <span :class="[collectionStatus.color, 'text-sm font-medium']">Статус</span>
              </div>
              <p :class="['font-bold text-white text-lg']">{{ collectionStatus.text }}</p>
            </div>
          </div>
        </div>

        <!-- Статистика коллекции -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Общая статистика -->
          <div
            class="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl sm:p-8 p-5 border border-white/20 hover:shadow-pink-500/20 transition-all duration-500"
          >
            <div class="flex items-center gap-4 mb-8">
              <i class="pi pi-chart-bar text-pink-400 text-3xl"></i>
              <h3 class="text-2xl font-bold text-white">Статистика коллекции</h3>
            </div>

            <div class="space-y-6">
              <div
                class="backdrop-blur-md bg-gradient-to-r from-red-500/20 to-pink-500/20 rounded-2xl p-6 border border-red-300/30 hover:border-red-300/50 transition-all duration-300 hover:scale-105"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <i class="pi pi-heart-fill text-red-400 text-2xl"></i>
                    <span class="text-red-100 font-medium">Всего фильмов</span>
                  </div>
                  <span class="text-3xl font-bold text-white">{{
                    movieStore.moviesCollection?.length || 0
                  }}</span>
                </div>
              </div>

              <div
                class="backdrop-blur-md bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-2xl p-6 border border-amber-300/30 hover:border-amber-300/50 transition-all duration-300 hover:scale-105"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <i class="pi pi-star-fill text-yellow-400 text-2xl"></i>
                    <span class="text-amber-100 font-medium">Средний рейтинг</span>
                  </div>
                  <span class="text-3xl font-bold text-white">{{ averageRating }}</span>
                </div>
              </div>

              <div
                class="backdrop-blur-md bg-gradient-to-r from-purple-500/20 to-violet-500/20 rounded-2xl p-6 border border-purple-300/30 hover:border-purple-300/50 transition-all duration-300 hover:scale-105"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <i class="pi pi-tags text-violet-400 text-2xl"></i>
                    <span class="text-purple-100 font-medium">Любимый жанр</span>
                  </div>
                  <span class="text-xl font-bold text-white">{{ favoriteGenre }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Топ жанров -->
          <div
            class="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl sm:p-8 p-4 border border-white/20 hover:shadow-indigo-500/20 transition-all duration-500"
          >
            <div class="flex items-center gap-4 mb-8">
              <i class="pi pi-list text-indigo-400 text-3xl"></i>
              <h3 class="text-2xl font-bold text-white">Популярные жанры</h3>
            </div>

            <div v-if="topGenres.length === 0" class="text-center text-purple-200 py-12">
              <i class="pi pi-inbox text-6xl mb-6 opacity-50"></i>
              <p class="text-xl">Добавьте фильмы в коллекцию</p>
            </div>

            <div v-else class="space-y-4">
              <div
                v-for="(genre, index) in topGenres"
                :key="genre.name"
                class="backdrop-blur-md bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl sm:p-4 p-2 border border-indigo-300/30 hover:border-indigo-300/50 transition-all duration-300 hover:scale-105"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center sm:gap-4 gap-2">
                    <div
                      class="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg"
                    >
                      {{ index + 1 }}
                    </div>
                    <span class="font-semibold text-white text-lg">{{ genre.name }}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-indigo-200 font-medium"
                      >{{ genre.count }} фильм{{
                        genre.count === 1 ? '' : genre.count < 5 ? 'а' : 'ов'
                      }}</span
                    >
                    <span
                      class="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg"
                    >
                      {{ genre.percentage }}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Достижения -->
        <div
          class="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl sm:p-8 p-5 border border-white/20 hover:shadow-amber-500/20 transition-all duration-500"
        >
          <div class="flex items-center gap-4 mb-8">
            <i class="pi pi-trophy text-amber-400 text-3xl"></i>
            <h3 class="text-2xl font-bold text-white">Достижения</h3>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div
              :class="[
                'p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 border-2',
                movieStore.moviesCollection?.length >= 1
                  ? 'backdrop-blur-md bg-emerald-500/20 border-emerald-300/50 shadow-emerald-500/20 shadow-lg'
                  : 'backdrop-blur-md bg-slate-500/20 border-slate-300/30',
              ]"
            >
              <i
                :class="[
                  'pi pi-heart text-3xl mb-3',
                  movieStore.moviesCollection?.length >= 1 ? 'text-emerald-400' : 'text-slate-400',
                ]"
              ></i>
              <p class="font-semibold text-white">Первый фильм</p>
            </div>

            <div
              :class="[
                'p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 border-2',
                movieStore.moviesCollection?.length >= 10
                  ? 'backdrop-blur-md bg-blue-500/20 border-blue-300/50 shadow-blue-500/20 shadow-lg'
                  : 'backdrop-blur-md bg-slate-500/20 border-slate-300/30',
              ]"
            >
              <i
                :class="[
                  'pi pi-bookmark text-3xl mb-3',
                  movieStore.moviesCollection?.length >= 10 ? 'text-blue-400' : 'text-slate-400',
                ]"
              ></i>
              <p class="font-semibold text-white">10 фильмов</p>
            </div>

            <div
              :class="[
                'p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 border-2',
                movieStore.moviesCollection?.length >= 25
                  ? 'backdrop-blur-md bg-purple-500/20 border-purple-300/50 shadow-purple-500/20 shadow-lg'
                  : 'backdrop-blur-md bg-slate-500/20 border-slate-300/30',
              ]"
            >
              <i
                :class="[
                  'pi pi-crown text-3xl mb-3',
                  movieStore.moviesCollection?.length >= 25 ? 'text-purple-400' : 'text-slate-400',
                ]"
              ></i>
              <p class="font-semibold text-white">25 фильмов</p>
            </div>

            <div
              :class="[
                'p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 border-2',
                movieStore.moviesCollection?.length >= 50
                  ? 'backdrop-blur-md bg-amber-500/20 border-amber-300/50 shadow-amber-500/20 shadow-lg'
                  : 'backdrop-blur-md bg-slate-500/20 border-slate-300/30',
              ]"
            >
              <i
                :class="[
                  'pi pi-star-fill text-3xl mb-3',
                  movieStore.moviesCollection?.length >= 50 ? 'text-amber-400' : 'text-slate-400',
                ]"
              ></i>
              <p class="font-semibold text-white">50 фильмов</p>
            </div>
          </div>
        </div>

        <!-- Кнопка выхода -->
        <div class="flex justify-center pt-8">
          <button
            @click="signOutMethod"
            class="backdrop-blur-md bg-gradient-to-r from-red-500 to-rose-500 text-white py-4 px-10 rounded-2xl hover:from-red-600 hover:to-rose-600 transition-all duration-300 flex items-center justify-center gap-4 shadow-2xl hover:shadow-red-500/30 transform hover:scale-105 border border-red-300/30 hover:border-red-300/50"
          >
            <i class="pi pi-sign-out text-xl"></i>
            <span class="font-semibold text-lg">Выйти из аккаунта</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animation-delay-2000 {
  animation-delay: 2s;
}

.animation-delay-4000 {
  animation-delay: 4s;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.1;
  }
  50% {
    opacity: 0.3;
  }
}
</style>
