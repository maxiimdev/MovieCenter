import { getMoviesFromCollection } from '@/api/firebase'
import { type Movie } from '@/types/Movie'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMovieStore = defineStore('movie', () => {
  const movies = ref<Movie[]>()
  const moviesCollection = ref<Movie[]>([])
  const popularMovies = ref<Movie[]>([])

  const updateMoviesStatusLocal = () => {
    // Проверяем, есть ли фильмы в movies или popularMovies
    if (
      (!movies.value || movies.value.length === 0) &&
      (!popularMovies.value || popularMovies.value.length === 0)
    ) {
      return
    }

    // Создаем Set для быстрой проверки
    const collectionIds = new Set(moviesCollection.value.map((movie) => movie.id))

    // Обновляем статус для movies
    if (movies.value) {
      movies.value.forEach((movie) => {
        movie.isAdd = collectionIds.has(movie.id)
      })
    }

    // Обновляем статус для popularMovies
    if (popularMovies.value) {
      popularMovies.value.forEach((movie) => {
        movie.isAdd = collectionIds.has(movie.id)
      })
    }
  }

  const loadMoviesCollection = async () => {
    try {
      const data = await getMoviesFromCollection()
      moviesCollection.value = data

      // После загрузки коллекции обновляем статусы
      updateMoviesStatusLocal()
    } catch (error) {
      console.error('Ошибка загрузки коллекции:', error)
    }
  }

  return {
    movies,
    moviesCollection,
    popularMovies,
    updateMoviesStatusLocal,
    loadMoviesCollection,
  }
})
