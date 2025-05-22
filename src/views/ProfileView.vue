<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'
import { getAuth, signOut } from 'firebase/auth'
import { useRouter } from 'vue-router'

const router = useRouter()

const userStore = useUserStore()

const signOutMethod = async (): Promise<void> => {
  await signOut(getAuth())
  userStore.userId = ''
  router.push('/auth')
}
// Загрузка данных о фильмах
</script>

<template>
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4 flex flex-col gap-6">
      <h1 class="text-3xl font-bold text-center text-gray-800">Личный кабинет</h1>

      <div class="flex flex-col gap-4">
        <!-- ID пользователя -->
        <div class="flex items-center gap-3">
          <i class="pi pi-user text-blue-500 text-2xl"></i>
          <div>
            <span class="text-gray-600">ID:</span>
            <span class="ml-2 font-medium">{{ userStore.userId }}</span>
          </div>
        </div>

        <!-- Дата регистрации -->
        <div class="flex items-center gap-3">
          <i class="pi pi-calendar text-blue-500 text-2xl"></i>
          <div>
            <span class="text-gray-600">Дата регистрации:</span>
            <span class="ml-2 font-medium">{{ `2025.12.05` }}</span>
          </div>
        </div>

        <!-- Лайкнутые фильмы -->
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <i class="pi pi-heart text-blue-500 text-2xl"></i>
            <div>
              <span class="text-gray-600">Лайкнутые фильмы:</span>
              <span class="ml-2 font-medium">{{ `7` }}</span>
            </div>
          </div>
          <!-- <ul class="list-disc pl-6">
            <li v-for="movie in likedMovies" :key="movie.id" class="text-gray-800">
              {{ movie.title }} ({{ movie.release_date?.split('-')[0] || 'N/A' }})
            </li>
          </ul> -->
        </div>

        <!-- Просмотренные фильмы -->
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <i class="pi pi-eye text-blue-500 text-2xl"></i>
            <div>
              <span class="text-gray-600">Просмотренные фильмы:</span>
              <span class="ml-2 font-medium">{{ `watchedMovies.length` }}</span>
            </div>
          </div>
          <!-- <ul class="list-disc pl-6">
            <li v-for="movie in watchedMovies" :key="movie.id" class="text-gray-800">
              {{ movie.title }} ({{ movie.release_date?.split('-')[0] || 'N/A' }})
            </li>
          </ul> -->
        </div>
      </div>

      <!-- Кнопка выхода -->
      <button
        @click="signOutMethod"
        class="bg-red-500 text-white py-2 px-4 rounded-full hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
      >
        <i class="pi pi-sign-out"></i>
        Выйти
      </button>
    </div>
  </div>
</template>
