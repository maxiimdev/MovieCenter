<template>
  
  <AppLoader v-if="isLoading" />

  <div class="min-h-screen p-8 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 relative">

  
     
      <MovieGrid
        :movies="movieStore.moviesCollection.filter((movie) => movie.isAdd)"
        :emptyMessage="'Фильмы не найдены'"
        :showSearchLink="false"
        :isLoading="isLoading"
      />
  </div>
   
</template>

<script setup lang="ts">

import { useMovieStore } from '@/stores/movieStore'
import MovieGrid from '@/components/layout/AppGridMovie.vue'

import AppLoader from '@/components/common/AppLoader.vue'
import { onMounted, ref } from 'vue'
import { getMoviesFromCollection } from '@/api/firebase'

const movieStore = useMovieStore()
const isLoading = ref(false)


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
