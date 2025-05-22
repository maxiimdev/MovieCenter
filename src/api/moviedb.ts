import axios from 'axios'
import type { Movie } from '@/types/Movie'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'

const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: 'ru-RU',
  },
})

export const moviedbService = {
  // Получить популярные фильмы
  async getPopularMovies(page: number = 1): Promise<Movie[]> {
    const response = await tmdb.get('/movie/popular', { params: { page } })
    return response.data.results
  },
  
  // Поиск фильмов
  async searchMovies(query: string, page: number = 1): Promise<Movie[]> {
    if (!query || query.length < 3) return []
    
    const response = await tmdb.get('/search/movie', { params: { query, page } })
    return response.data.results
  },
  
  // Получить детали фильма
  async getMovieDetails(movieId: string): Promise<Movie> {
    const response = await tmdb.get(`/movie/${movieId}`, {
      params: { append_to_response: 'credits,images,videos' },
    })
    return response.data
  }
}