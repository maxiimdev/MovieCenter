import type { Movie } from '@/types/Movie'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMovieStore = defineStore('movie', () => {
  const movies = ref<Movie[]>()

  const moviesCollection= ref<Movie[]>([])
  
  return {
    movies,
    moviesCollection,
  }
})